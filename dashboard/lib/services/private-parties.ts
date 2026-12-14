import "server-only"
import { currentPartyWindow } from "@/lib/current-party-window"
import { assertStudioAccess } from "@/lib/auth/api"
import { supabase } from "@/lib/supabase/server"
import { businessDate, offsetDate, resolveReportPeriod } from "@/lib/date-range"
import { fetchAllRows } from "@/lib/supabase/pagination"
import { hasHistoricalPartyEvidence, isReportablePtsClass } from "@/lib/services/pts-class-filters"

export type PartySalesRow = {
  studio_id: number
  date: string
  events: number
  seats: number
  revenue: number
}

type DailyRow = {
  studio_id: number; report_date: string; class_event_count: number | string | null
  seats_sold: number | string | null; class_sales: number | string | null; fee_sales: number | string | null
}
type EventRow = {
  id: number; studio_id: number; event_date: string; seats_sold: number | string | null
  class_sales: number | string | null; fee_sales: number | string | null
  painting?: string | null; class_time?: string | null; capacity?: number | string | null
}

const numberValue = (value: number | string | null) => {
  const parsed = Number(value ?? 0)
  if (!Number.isFinite(parsed)) throw new Error("Invalid private-party sales amount")
  return parsed
}

/** Current event detail replaces range-load history only for matching studio/dates. */
export function reconcilePartySales(current: EventRow[], historical: DailyRow[], timeZones = new Map<number, string | null>()): PartySalesRow[] {
  const daily = new Map<string, PartySalesRow>()
  for (const row of current) {
    if (!isReportablePtsClass(row, timeZones.get(row.studio_id)) ||
        !hasHistoricalPartyEvidence({ ...row, reporting_class_type: "Private Party" })) continue
    const key = `${row.studio_id}:${row.event_date}`
    const value = daily.get(key) ?? { studio_id: row.studio_id, date: row.event_date, events: 0, seats: 0, revenue: 0 }
    value.events += 1
    value.seats += numberValue(row.seats_sold)
    value.revenue += numberValue(row.class_sales) + numberValue(row.fee_sales)
    daily.set(key, value)
  }
  // Even a date containing only excluded placeholders has current detail coverage.
  // Do not reintroduce those classes through an older daily aggregate.
  const currentKeys = new Set(current.map(row => `${row.studio_id}:${row.event_date}`))
  for (const row of historical) {
    const key = `${row.studio_id}:${row.report_date}`
    if (currentKeys.has(key)) continue
    const value = daily.get(key) ?? { studio_id: row.studio_id, date: row.report_date, events: 0, seats: 0, revenue: 0 }
    value.events += numberValue(row.class_event_count)
    value.seats += numberValue(row.seats_sold)
    value.revenue += numberValue(row.class_sales) + numberValue(row.fee_sales)
    daily.set(key, value)
  }
  return [...daily.values()].sort((a, b) => a.date.localeCompare(b.date) || a.studio_id - b.studio_id)
}

function summarize(rows: PartySalesRow[]) {
  const events = rows.reduce((sum, row) => sum + row.events, 0)
  const revenue = rows.reduce((sum, row) => sum + row.revenue, 0)
  const seats = rows.reduce((sum, row) => sum + row.seats, 0)
  return { events, revenue, seats, averageValue: events ? revenue / events : null, averageGuests: events ? seats / events : null }
}

export type PrivatePartyLead = {
  studio_id: number; source_lead_id: number; received_date: string
  source_class_id?: string | null; received_date_basis?: string | null
  source_stage: string; source_disposition?: string | null; stage: string; converted: boolean; estimated_value: number | string | null
}

export function summarizePartyLeads(rows: PrivatePartyLead[]) {
  const inquiries = rows.filter(row => row.received_date_basis !== "direct_online_booking_audit")
  const directOnlineBookings = new Set(rows
    .filter(row => row.received_date_basis === "direct_online_booking_audit" && (row.converted || row.source_class_id))
    .map(row => row.studio_id + ":" + (row.source_class_id ?? "lead-" + row.source_lead_id))).size
  const qualified = inquiries.filter(row => row.source_disposition?.trim().toLowerCase() !== "inactive")
  const excludedInactive = inquiries.length - qualified.length
  const converted=qualified.filter(row=>row.converted)
  const valued=converted.filter(row=>row.estimated_value!==null)
  const lost = qualified.filter(row => row.stage === "lost")
  const reasonCounts = new Map<string, number>()
  for (const row of lost) {
    const recorded = row.source_disposition?.trim().replace(/\s+/g, " ")
    const reason = !recorded || /^(?:active|unknown|dispositioned)$/i.test(recorded) ? "Not specified" : recorded
    reasonCounts.set(reason, (reasonCounts.get(reason) ?? 0) + 1)
  }
  const lossReasons = [...reasonCounts].map(([reason, count]) => ({ reason, count, shareOfLost: count / lost.length * 100 }))
    .sort((a, b) => b.count - a.count || a.reason.localeCompare(b.reason))
  const stages=Object.fromEntries(['new','deposit_requested','booked','completed','lost','unknown'].map(stage=>[stage,qualified.filter(row=>row.stage===stage).length]))
  return { received:inquiries.length, directOnlineBookings, qualifiedReceived:qualified.length, excludedInactive, converted:converted.length, conversionRate:qualified.length?converted.length/qualified.length*100:null,
    stages, lossReasons, estimatedBookedValue:valued.reduce((sum,row)=>sum+numberValue(row.estimated_value),0),
    valuedBookings:valued.length, unvaluedBookings:converted.length-valued.length }
}

async function getPrivatePartyPeriod(studioId: string, start: string, end: string, allowedStudioIds: number[] = [], salesCutoff?: string) {
  const { periodStart, periodEnd } = resolveReportPeriod(start, end)
  assertStudioAccess({ allowedStudioIds }, studioId)
  const selectedIds = studioId === "all" ? allowedStudioIds : [Number(studioId)]
  const client = supabase
  const completedThrough = offsetDate(businessDate(), -1)
  const salesEnd = salesCutoff ?? (periodEnd < completedThrough ? periodEnd : completedThrough)
  const scope = <T>(query: T): T =>
    (query as T & { in: (field: string, values: number[]) => T }).in("studio_id", selectedIds)
  const [current, historical, studiosResult, leadResult, coverageResult, pipelineResult, bookingResult] = await Promise.all([
    fetchAllRows(scope(client.from("pts_class_sales_reporting")
      .select("id,studio_id,event_date,painting,class_time,capacity,seats_sold,class_sales,fee_sales")
      .eq("reporting_class_type", "Private Party").gte("event_date", periodStart).lte("event_date", salesEnd))
      .order("event_date").order("studio_id").order("id")),
    fetchAllRows(scope(client.from("pts_class_type_sales_daily_reporting")
      .select("studio_id,report_date,source_class_type,class_event_count,seats_sold,class_sales,fee_sales")
      .eq("reporting_class_type", "Private Party").gte("report_date", periodStart).lte("report_date", salesEnd))
      .order("report_date").order("studio_id").order("source_class_type")),
    fetchAllRows(client.from("studios").select("id,studio_name,timezone").in("id", selectedIds).order("id")),
    fetchAllRows(client.from("pts_private_party_leads_reporting")
      .select("studio_id,source_lead_id,received_date,received_date_basis,source_class_id,source_stage,source_disposition,stage,converted,estimated_value")
      .in("studio_id", selectedIds).gte("received_date",periodStart).lte("received_date",periodEnd).order("studio_id").order("source_lead_id")),
    fetchAllRows(client.from("pts_private_party_history_coverage")
      .select("studio_id,source_count,loaded_count,source_first_date,source_last_date,completed_at,transition_history_available,history_from,unknown_date_count")
      .in("studio_id", selectedIds).order("studio_id")),
    fetchAllRows(client.from("pts_private_party_leads_reporting")
      .select("studio_id,source_lead_id,source_class_id,event_date,stage,estimated_value,retrieved_at")
      .in("studio_id", selectedIds).in("stage", ["new", "deposit_requested", "booked"])
      .order("studio_id").order("source_lead_id")),
    fetchAllRows(client.from("pts_private_party_leads_reporting")
      .select("studio_id,source_lead_id,source_class_id,event_date,stage,first_booked_date,received_date,received_date_basis,converted")
      .in("studio_id", selectedIds).order("studio_id").order("source_lead_id")),
  ])
  for (const result of [current, historical, studiosResult, bookingResult]) if (result.error) throw result.error
  for(const result of [leadResult,coverageResult,pipelineResult])if(result.error)throw result.error
  const leadRows=(leadResult.data??[]) as PrivatePartyLead[]
  const coverage=coverageResult.data??[]
  const coveredIds=new Set(coverage.map(row=>Number(row.studio_id)))
  const allStudiosCovered=(studiosResult.data??[]).every(studio=>coveredIds.has(Number(studio.id))) && coverage.every(row=>row.history_from && periodStart>=String(row.history_from))
  const leadSummary=summarizePartyLeads(leadRows.filter(row=>coveredIds.has(row.studio_id)))
  const timeZones = new Map((studiosResult.data ?? []).map(studio => [Number(studio.id), studio.timezone as string | null]))
  const rows = reconcilePartySales((current.data ?? []) as EventRow[], (historical.data ?? []) as DailyRow[], timeZones)
  const studios = (studiosResult.data ?? []).map((studio) => {
    const ownRows = rows.filter((row) => row.studio_id === studio.id)
    return { id: studio.id as number, name: studio.studio_name as string, hasSales: ownRows.length > 0, ...summarize(ownRows),
      leads:coveredIds.has(Number(studio.id))?summarizePartyLeads(leadRows.filter(row=>row.studio_id===studio.id)):null }
  })
  const monthly = new Map<string, PartySalesRow[]>()
  for (const row of rows) {
    const month = row.date.slice(0, 7)
    monthly.set(month, [...(monthly.get(month) ?? []), row])
  }
  const partyKey = (row: { studio_id: number; source_class_id?: string | null; source_lead_id: number }) =>
    row.studio_id + ":" + (row.source_class_id ?? "lead-" + row.source_lead_id)
  const bookings = bookingResult.data ?? []
  const confirmedInPeriod = bookings.filter(row => {
    const direct = row.received_date_basis === "direct_online_booking_audit"
    if (!row.converted && !(direct && row.source_class_id)) return false
    const date = direct ? row.received_date : row.first_booked_date
    return date && date >= periodStart && date <= periodEnd
  })
  const activities = allStudiosCovered ? {
    held: new Set(bookings.filter(row => row.stage === "completed" && row.event_date &&
      row.event_date >= periodStart && row.event_date <= salesEnd).map(partyKey)).size,
    bookings: new Set(confirmedInPeriod.map(partyKey)).size,
  } : null
  const pipelineRows = pipelineResult.data ?? []
  const today = businessDate()
  const pipeline = (values: typeof pipelineRows) => ({
    new: values.filter(row => row.stage === "new").length,
    deposit_requested: values.filter(row => row.stage === "deposit_requested").length,
    booked: new Set(values.filter(row => row.stage === "booked" && row.event_date && row.event_date > today)
      .map(partyKey)).size,
    undatedOrPast: values.filter(row => row.stage === "booked" && (!row.event_date || row.event_date <= today)).length,
  })
  const pipelineCovered = (studiosResult.data ?? []).length > 0 &&
    (studiosResult.data ?? []).every(studio => coveredIds.has(Number(studio.id)))
  return {
    currentWindow: currentPartyWindow((studiosResult.data??[]) as {id:number;studio_name:string;timezone:string|null}[],pipelineRows,coverage,new Date(),selectedIds),
    pipeline: { summary: pipelineCovered ? pipeline(pipelineRows) : null,
      studios: (studiosResult.data ?? []).map(studio => ({ id: Number(studio.id), name: String(studio.studio_name),
        counts: coveredIds.has(Number(studio.id)) ? pipeline(pipelineRows.filter(row => row.studio_id === studio.id)) : null })) },
    activities,
    period: { startDate: periodStart, endDate: periodEnd, salesThrough: salesEnd },
    leads: { status: allStudiosCovered?"complete" as const:coverage.length?"partial" as const:"pending" as const,
      summary:allStudiosCovered?leadSummary:null, coverage,
      unknownDateCount:coverage.reduce((sum,row)=>sum+Number(row.unknown_date_count??0),0),
      monthly:allStudiosCovered?[...new Set(leadRows.map(row=>row.received_date.slice(0,7)))].sort().map(month=>({month,...summarizePartyLeads(leadRows.filter(row=>row.received_date.startsWith(month)))})):[],
      studiosCovered:coveredIds.size, studiosRequested:(studiosResult.data??[]).length },
    sales: { hasSales: rows.length > 0, ...summarize(rows) },
    studios,
    monthly: [...monthly].map(([month, values]) => ({ month, ...summarize(values) })),
    coverage: { firstDate: rows.at(0)?.date ?? null, lastDate: rows.at(-1)?.date ?? null },
  }
}

/** Match calendar dates, clamping February 29 to February 28 in a non-leap year. */
export function previousYearDate(value: string, years: number) {
  const [year, month, day] = value.split("-").map(Number)
  const targetYear = year - years
  const lastDay = new Date(Date.UTC(targetYear, month, 0)).getUTCDate()
  return `${targetYear}-${String(month).padStart(2, "0")}-${String(Math.min(day, lastDay)).padStart(2, "0")}`
}

export function partyMetricChange(current: number | null, previous: number | null) {
  if (current === null || previous === null) return null
  return { difference: current - previous, percent: previous === 0 ? null : (current - previous) / previous * 100 }
}

export async function getPrivateParties(studioId: string, start: string, end: string, allowedStudioIds: number[] = []) {
  const current = await getPrivatePartyPeriod(studioId, start, end, allowedStudioIds)
  const comparisons = await Promise.all([1, 2].filter(years => previousYearDate(current.period.startDate, years) >= "2024-01-01").map(async years => {
    const previous = await getPrivatePartyPeriod(studioId,
      previousYearDate(current.period.startDate, years), previousYearDate(current.period.endDate, years),
      allowedStudioIds, previousYearDate(current.period.salesThrough, years))
    const currentLeads = current.leads.summary
    const previousLeads = previous.leads.summary
    return { yearsAgo: years, period: previous.period, leads: previousLeads, sales: previous.sales, activities: previous.activities,
      changes: {
        leads: partyMetricChange(currentLeads?.qualifiedReceived ?? null, previousLeads?.qualifiedReceived ?? null),
        parties: partyMetricChange(current.sales.hasSales ? current.sales.events : null, previous.sales.hasSales ? previous.sales.events : null),
        averageGuests: partyMetricChange(current.sales.averageGuests, previous.sales.averageGuests),
        averageRevenue: partyMetricChange(current.sales.averageValue, previous.sales.averageValue),
        revenue: partyMetricChange(current.sales.hasSales ? current.sales.revenue : null, previous.sales.hasSales ? previous.sales.revenue : null),
        conversionPoints: currentLeads?.conversionRate != null && previousLeads?.conversionRate != null
          ? currentLeads.conversionRate - previousLeads.conversionRate : null,
      } }
  }))
  return { ...current, comparisons }
}

export type PrivatePartiesData = Awaited<ReturnType<typeof getPrivateParties>>

