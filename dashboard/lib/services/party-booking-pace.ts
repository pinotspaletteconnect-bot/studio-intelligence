import "server-only"
import { assertStudioAccess } from "@/lib/auth/api"
import { offsetDate, resolveReportPeriod } from "@/lib/date-range"
import { supabase } from "@/lib/supabase/server"
import { fetchAllRows } from "@/lib/supabase/pagination"

export type PaceSnapshot = {
  studio_id: number; snapshot_date: string; window_start: string; window_end: string
  captured_at: string; timezone: string; confirmed_count: number; coverage: string
}
export function localDate(now: Date, timezone: string) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now).map(p => [p.type, p.value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}
export function paceWindow(cutoff: string) {
  resolveReportPeriod(cutoff, cutoff)
  return { cutoff, start: offsetDate(cutoff, 1), end: offsetDate(cutoff, 30) }
}
function priorDate(date: string) {
  const [y, m, d] = date.split("-").map(Number)
  return `${y - 1}-${String(m).padStart(2, "0")}-${String(Math.min(d, new Date(Date.UTC(y - 1, m, 0)).getUTCDate())).padStart(2, "0")}`
}
function captureMinute(row: PaceSnapshot) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {timeZone: row.timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23"}).formatToParts(new Date(row.captured_at)).map(p => [p.type,p.value]))
  return Number(p.hour) * 60 + Number(p.minute)
}
function verifiedSnapshot(rows: PaceSnapshot[], studioId: number, cutoff: string, timezone: string) {
  const w = paceWindow(cutoff)
  const found = rows.filter(row => row.studio_id === studioId && row.snapshot_date === cutoff)
  // Never choose an arbitrary winner from duplicate/conflicting or differently scoped captures.
  if (found.length !== 1) return null
  const row = found[0]
  const captured = new Date(row.captured_at)
  if (row.coverage !== "complete" || row.timezone !== timezone ||
      !Number.isFinite(captured.valueOf()) || localDate(captured, timezone) !== cutoff ||
      row.window_start !== w.start || row.window_end !== w.end ||
      !Number.isSafeInteger(row.confirmed_count) || row.confirmed_count < 0) return null
  return row
}
export function compareBookingPace(studios: { id: number; studio_name: string; timezone: string | null }[], rows: PaceSnapshot[], now: Date, cutoff?: string) {
  if (cutoff) resolveReportPeriod(cutoff, cutoff)
  const values = studios.map(studio => {
    const timezone = studio.timezone
    const today = timezone ? localDate(now, timezone) : null
    const date = cutoff ?? today
    if (!date || !timezone) return { id: studio.id, name: studio.studio_name, timezone, current: null, previous: null, count: null, previousCount: null, delta: null, status: "insufficient_history" as const, window: null, previousWindow: null }
    const window = paceWindow(date), previousWindow = paceWindow(priorDate(date))
    // No future cutoff or latest-state reconstruction of an earlier date.
    const candidate = date <= today! ? verifiedSnapshot(rows, studio.id, date, timezone) : null
    const current = candidate && new Date(candidate.captured_at) <= now ? candidate : null
    const previous = verifiedSnapshot(rows, studio.id, previousWindow.cutoff, timezone)
    const count = current?.confirmed_count ?? null, previousCount = previous?.confirmed_count ?? null
    // Same date alone is not a matched booking cutoff: reject morning/evening mixes.
    const aligned = current && previous && Math.abs(captureMinute(current) - captureMinute(previous)) <= 15
    const delta = count === null || previousCount === null || !aligned ? null : {
      count: count - previousCount,
      percent: previousCount === 0 ? null : (count - previousCount) / previousCount * 100,
    }
    return { id: studio.id, name: studio.studio_name, timezone, current, previous, count, previousCount, delta,
      status: delta ? "complete" as const : "insufficient_history" as const, window, previousWindow }
  })
  // A partial sum is never presented as the combined total, including a missing studio record.
  const total = (key: "count" | "previousCount") => values.length && values.every(s => s[key] !== null)
    ? values.reduce((sum, s) => sum + s[key]!, 0) : null
  const count = total("count"), previousCount = total("previousCount")
  return { studios: values, combined: { count, previousCount,
    studiosCovered: values.filter(s => s.count !== null).length, studiosRequested: values.length,
    delta: count === null || previousCount === null || !values.every(s => s.delta !== null) ? null : { count: count - previousCount, percent: previousCount === 0 ? null : (count - previousCount) / previousCount * 100 } },
    cutoffPolicy: "Observed daily snapshot; actual capture time shown for each studio. Comparison requires local capture times within 15 minutes. Not an end-of-day reconstruction." }
}
export async function getPartyBookingPace(studioId: string, allowedStudioIds: number[], now = new Date(), cutoff?: string) {
  assertStudioAccess({ allowedStudioIds }, studioId)
  const ids = studioId === "all" ? allowedStudioIds : [Number(studioId)]
  const studiosResult = await fetchAllRows(supabase.from("studios").select("id,studio_name,timezone").in("id", ids).order("id"))
  if (studiosResult.error) throw studiosResult.error
  const studios = (studiosResult.data ?? []) as { id: number; studio_name: string; timezone: string | null }[]
  if (studios.length !== ids.length) throw Error("Studio coverage incomplete")
  const dates = [...new Set(studios.flatMap(s => {
    const date = cutoff ?? (s.timezone ? localDate(now, s.timezone) : null)
    return date ? [date, priorDate(date)] : []
  }))]
  const result = await fetchAllRows(supabase.from("pts_party_booking_pace_reporting")
    .select("studio_id,snapshot_date,window_start,window_end,captured_at,timezone,confirmed_count,coverage")
    .in("studio_id", ids).in("snapshot_date", dates).order("studio_id").order("snapshot_date"))
  // Additive rollout: an unapplied migration means unavailable, never a zero census.
  if (result.error && !["42P01", "PGRST205"].includes(result.error.code)) throw result.error
  return compareBookingPace(studios, result.error ? [] : result.data as PaceSnapshot[], now, cutoff)
}
export type PartyBookingPace = Awaited<ReturnType<typeof getPartyBookingPace>>
