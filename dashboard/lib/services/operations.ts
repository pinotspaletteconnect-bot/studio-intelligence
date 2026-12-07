import { assertStudioAccess } from "@/lib/auth/api"
import { fetchAllRows } from "@/lib/supabase/pagination"
import { resolveReportPeriod } from "@/lib/date-range"
import { supabase } from "@/lib/supabase/server"
import { hasHistoricalPartyEvidence, isReportablePtsClass } from "@/lib/services/pts-class-filters"
import { getHomebaseLabor } from "@/lib/services/homebase-labor"

type DailyOperationsRow = {
  studio_id: number
  report_date: string
  class_event_count: number | string | null
  seats_sold: number | string | null
  capacity: number | string | null
  class_sales: number | string | null
  fee_sales: number | string | null
  product_sales: number | string | null
  food_and_beverage_sales: number | string | null
  other_product_sales: number | string | null
  unmapped_product_sales: number | string | null
  total_sales: number | string | null
}

type ProductRow = {
  studio_id: number
  report_date: string
  product_group: string | null
  department: string | null
  subcategory: string | null
  item_name: string | null
  quantity: number | string | null
  net_sales: number | string | null
}

type ClassTypeRow = {
  studio_id: number
  event_date?: string
  report_date?: string
  painting?: string | null
  class_time?: string | null
  reporting_class_type: string
  class_event_count?: number | string | null
  seats_sold: number | string | null
  capacity?: number | string | null
  class_sales: number | string | null
  fee_sales: number | string | null
  product_sales?: number | string | null
  net_sales?: number | string | null
}

type ClassLeadTimeRow = {
  studio_id: number
  seats_sold: number | string | null
  lead_time_average: number | string | null
}

export type OperationsCardKey =
  | "totalSales" | "classSales" | "seatsSold" | "averageLeadTime"
  | "foodBeverageSales" | "foodSales" | "foodBeverageShare" | "foodBeveragePerSeat"
  | "revenuePerSeat" | "candleSales" | "artSuppliesSales" | "averageDailySales"
  | "privatePartyEvents" | "mobileEventCount"

export type OperationsDashboardData = {
  studioKpis: Array<{ studioId: number; values: Record<OperationsCardKey, number | null> }>

  period: { startDate: string; endDate: string; days: number }
  comparison?: {
    label: string
    period: { startDate: string; endDate: string }
    kpis: OperationsDashboardData["kpis"]
    changes: Partial<
      Record<
        keyof OperationsDashboardData["kpis"],
        { absolute: number; percent: number | null }
      >
    >
  }
  kpis: {
    totalSales: number
    classSales: number
    foodBeverageSales: number
    foodBeverageShare: number
    candleSales: number
    candleQuantity: number
    artSuppliesSales: number
    artSuppliesQuantity: number
    foodSales: number
    foodQuantity: number
    liquorSales: number
    wineSales: number
    beerSales: number
    miscDrinksSales: number
    alcoholSpecialSales: number
    recordedVideosSales: number
    framesSales: number
    thpkSales: number
    miscProductSales: number
    regularSales: number
    littleBrushesSales: number
    paintItForwardSales: number
    privatePartySales: number
    mobileEventSales: number
    noClassSales: number
    merchandiseSales: number
    seatsSold: number
    revenuePerSeat: number
    foodBeveragePerSeat: number
    attendancePercent: number
    averageLeadTime: number
    privatePartyEvents: number
    privatePartyAverageSeats: number
    privatePartyAverageRevenue: number
    mobileEventCount: number
    mobileEventAverageSeats: number
    mobileEventAverageRevenue: number
    averageDailySales: number
  }
  daily: Array<{
    date: string
    totalSales: number
    classSales: number
    foodBeverageSales: number
    merchandiseSales: number
    seatsSold: number
    revenuePerSeat: number
    foodBeveragePerSeat: number
    laborCost: number | null
    laborPercent: number | null
    cogsLaborCost: number | null
    cogsLaborPercent: number | null
    overheadLaborCost: number | null
    overheadLaborPercent: number | null
  }>
  studioSales: Array<{
    studioId: number
    studioName: string
    totalSales: number
    seatsSold: number
    foodBeverageShare: number
    foodBeverageSales: number
    revenuePerSeat: number | null
    averageLeadTime: number | null
    daily: Array<{ date: string; totalSales: number }>
  }>
  classTypes: Array<{
    name: string
    events: number
    seatsSold: number
    classSales: number
    feeSales: number
  }>
  foodBeverage: Array<{
    subcategory: string
    sales: number
    quantity: number
    share: number
    items: Array<{ name: string; sales: number; quantity: number }>
  }>
}

type ClassDetailRow = {
  id: number
  studio_id: number
  painting: string | null
  class_time: string | null
  room: string | null
  source_class_type: string | null
  reporting_class_type: string
  seats_sold: number | string | null
  capacity: number | string | null
  lead_time_average: number | string | null
  source_class_sales: number | string | null
  third_party_sales: number | string | null
  class_sales: number | string | null
  product_sales: number | string | null
  fee_sales: number | string | null
  net_sales: number | string | null
}

type DailyDetailOperationsRow = {
  studio_id: number
  seats_sold: number | string | null
  food_and_beverage_sales: number | string | null
  total_sales: number | string | null
}

export type DailyOperatingDetailData = {
  date: string
  totals: {
    classes: number
    seatsSold: number
    capacity: number
    percentFull: number
    averageLeadTime: number | null
    foodBeverageSales: number
    revenuePerSeat: number
    ptsClassSales: number
    classpopSales: number
    classSales: number
    netSales: number
    actualLaborHours: number
    cogsLaborCost: number
    cogsLaborPercent: number | null
    overheadLaborCost: number
    overheadLaborPercent: number | null
    totalLaborCost: number
    totalLaborPercent: number | null
  }
  studios: Array<{
    id: number
    name: string
    totals: DailyOperatingDetailData["totals"]
    classes: Array<{
      id: number
      painting: string
      classTime: string | null
      room: string
      sourceClassType: string
      reportingClassType: string
      seatsSold: number
      capacity: number
      percentFull: number
      leadTimeAverage: number | null
      ptsClassSales: number
      classpopSales: number
      classSales: number
      productSales: number
      feeSales: number
      netSales: number
    }>
  }>
}

export type CandleSalesDetailData = {
  period: { startDate: string; endDate: string }
  totals: { sales: number; quantity: number }
  studios: Array<{
    id: number
    name: string
    sales: number
    quantity: number
    items: Array<{
      date: string
      name: string
      subcategory: string
      quantity: number
      sales: number
    }>
  }>
}

type ClassEventDetailRow = {
  id: number
  studio_id: number
  event_date: string
  painting: string | null
  class_time: string | null
  room: string | null
  source_class_type: string | null
  seats_sold: number | string | null
  capacity: number | string | null
  class_sales: number | string | null
  fee_sales: number | string | null
  net_sales: number | string | null
}

export type ClassEventSalesDetailData = {
  period: { startDate: string; endDate: string }
  totals: { events: number; seatsSold: number; revenue: number }
  studios: Array<{
    id: number
    name: string
    events: number
    seatsSold: number
    revenue: number
    classes: Array<{
      id: number
      date: string
      painting: string
      classTime: string | null
      room: string
      sourceClassType: string
      seatsSold: number
      capacity: number
      revenue: number
    }>
  }>
}

const numberValue = (value: unknown) => {
  const parsed = Number(value ?? 0)
  return Number.isFinite(parsed) ? parsed : 0
}

function addStudioFilter<T>(query: T, studioId?: string, allowedStudioIds: number[] = []): T {
  if (studioId && studioId !== "all") {
    return (query as T & { eq: (column: string, value: string) => T }).eq(
      "studio_id",
      studioId
    )
  }
  if (allowedStudioIds) {
    return (query as T & { in: (column: string, values: number[]) => T }).in(
      "studio_id",
      allowedStudioIds
    )
  }
  return query
}

async function getPagedProductRows(
  table: "pts_product_sales_reporting" | "pts_product_sales_daily_reporting",
  periodStart: string,
  periodEnd: string,
  studioId?: string,
  allowedStudioIds: number[] = []
): Promise<ProductRow[]> {
  assertStudioAccess({ allowedStudioIds }, studioId)
  const query = addStudioFilter(supabase.from(table)
    .select("studio_id,report_date,product_group,department,subcategory,item_name,quantity,net_sales")
    .gte("report_date", periodStart).lte("report_date", periodEnd), studioId, allowedStudioIds)
  const result = await fetchAllRows(query.order("report_date").order("id"))
  if (result.error) throw result.error
  return (result.data ?? []) as ProductRow[]
}

// The full Product Sales export includes sales entered with and without a class.
// Use the non-class export only for studio dates without full product detail.
function selectProductRows(fullRows: ProductRow[], nonClassRows: ProductRow[]): ProductRow[] {
  const studioDate = (row: ProductRow) => `${row.studio_id}:${row.report_date}`
  const fullStudioDates = new Set(fullRows.map(studioDate))
  return [...fullRows, ...nonClassRows.filter((row) => !fullStudioDates.has(studioDate(row)))]
}

export async function getOperationsDashboard(
  studioId?: string,
  startDate?: string,
  endDate?: string,
  allowedStudioIds: number[] = []
): Promise<OperationsDashboardData> {
  assertStudioAccess({ allowedStudioIds }, studioId)
  const { periodStart, periodEnd } = resolveReportPeriod(startDate, endDate, 7)

  const currentDailyQuery = addStudioFilter(
    supabase
      .from("pts_daily_operations_reporting")
      .select(
        "studio_id,report_date,class_event_count,seats_sold:class_reported_seats_sold,capacity:class_reported_capacity,class_sales:class_reported_class_sales,fee_sales:class_reported_fee_sales,product_sales:class_reported_product_sales,food_and_beverage_sales,other_product_sales:detailed_other_product_sales,unmapped_product_sales,total_sales:class_reported_net_sales"
      )
      .gte("report_date", periodStart)
      .lte("report_date", periodEnd),
    studioId,
    allowedStudioIds
  )
  const classTypesQuery = addStudioFilter(
    supabase
      .from("pts_class_sales_reporting")
      .select(
        "studio_id,event_date,painting,class_time,reporting_class_type,seats_sold,capacity,class_sales,fee_sales,product_sales,net_sales,lead_time_average"
      )
      .gte("event_date", periodStart)
      .lte("event_date", periodEnd),
    studioId,
    allowedStudioIds
  )
  const historicalClassTypesQuery = addStudioFilter(
    supabase
      .from("pts_class_type_sales_daily_reporting")
      .select(
        "studio_id,report_date,reporting_class_type,class_event_count,seats_sold,class_sales,fee_sales"
      )
      .gte("report_date", periodStart)
      .lte("report_date", periodEnd),
    studioId,
    allowedStudioIds
  )
  const historicalDailyQuery = addStudioFilter(
    supabase
      .from("pts_operations_daily")
      .select(
        "studio_id,report_date,class_event_count,seats_sold,capacity,class_sales,fee_sales,product_sales,food_and_beverage_sales,other_product_sales,unmapped_product_sales,total_sales"
      )
      .gte("report_date", periodStart)
      .lte("report_date", periodEnd),
    studioId,
    allowedStudioIds
  )
  const [
    currentDailyResult,
    historicalDailyResult,
    currentProductRows,
    historicalProductRows,
    classTypesResult,
    historicalClassTypesResult,
    laborResult,
  ] =
    await Promise.all([
      fetchAllRows(currentDailyQuery.order("report_date").order("studio_id")),
      fetchAllRows(historicalDailyQuery.order("report_date").order("studio_id")),
      getPagedProductRows(
        "pts_product_sales_reporting",
        periodStart,
        periodEnd,
        studioId,
        allowedStudioIds
      ),
      getPagedProductRows(
        "pts_product_sales_daily_reporting",
        periodStart,
        periodEnd,
        studioId,
        allowedStudioIds
      ),
      fetchAllRows(classTypesQuery.order("event_date").order("id")),
      fetchAllRows(historicalClassTypesQuery.order("report_date").order("studio_id").order("reporting_class_type")),
      getHomebaseLabor(studioId, periodStart, periodEnd, allowedStudioIds ?? []),
    ])

  if (currentDailyResult.error) throw currentDailyResult.error
  if (historicalDailyResult.error) throw historicalDailyResult.error
  if (classTypesResult.error) throw classTypesResult.error
  if (historicalClassTypesResult.error) throw historicalClassTypesResult.error

  // The range-import table preserves historical dashboard dates while the
  // daily-production view supplies newly collected dates. Prefer production
  // rows for the same studio/date so overlapping imports are never doubled.
  const dailyRowsByStudioDate = new Map<string, DailyOperationsRow>()
  for (const row of (historicalDailyResult.data ?? []) as DailyOperationsRow[]) {
    dailyRowsByStudioDate.set(`${row.studio_id}:${row.report_date}`, row)
  }
  for (const row of (currentDailyResult.data ?? []) as DailyOperationsRow[]) {
    dailyRowsByStudioDate.set(`${row.studio_id}:${row.report_date}`, row)
  }
  const dailyRows = [...dailyRowsByStudioDate.values()]
  const allProductRows = selectProductRows(historicalProductRows, currentProductRows)
  const productRows = allProductRows.filter(
    (row) => {
      const productLabel = [
        row.product_group,
        row.subcategory,
        row.item_name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
      const isPreorderPlaceholder = /pre[\s-]*order/.test(productLabel)

      return (
        row.department === "Food & Beverage" &&
        (numberValue(row.net_sales) !== 0 || !isPreorderPlaceholder)
      )
    }
  )
  const candleRows = allProductRows.filter(
    (row) => {
      const productLabel = [row.subcategory, row.item_name]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
      return (
        row.product_group === "Candles" &&
        (numberValue(row.net_sales) !== 0 ||
          !/pre[\s-]*order/.test(productLabel))
      )
    }
  )
  const foodRows = allProductRows.filter((row) => {
    const label = [row.subcategory, row.item_name]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
    return (
      row.product_group === "Food" &&
      (numberValue(row.net_sales) !== 0 || !/pre[\s-]*order/.test(label))
    )
  })
  const artSuppliesRows = allProductRows.filter(
    (row) => row.product_group === "Art Supplies"
  )
  const allCurrentClassTypeRows = (classTypesResult.data ?? []) as ClassTypeRow[]
  const currentClassStudioDates = new Set(
    allCurrentClassTypeRows.map((row) => `${row.studio_id}:${row.event_date}`)
  )
  const classLeadTimeRows = (classTypesResult.data ?? []).filter((row) => row.lead_time_average !== null) as ClassLeadTimeRow[]
  const studioIds = [...new Set([
    ...dailyRows.map((row) => row.studio_id),
    ...allCurrentClassTypeRows.map((row) => row.studio_id),
  ])]
  const studioNames = new Map<number, string>()
  const studioTimeZones = new Map<number, string>()

  if (studioIds.length) {
    const { data: studios, error: studiosError } = await fetchAllRows(supabase
      .from("studios")
      .select("id,studio_name,timezone")
      .in("id", studioIds).order("id"))

    if (studiosError) throw studiosError
    for (const studio of studios ?? []) {
      studioNames.set(studio.id, studio.studio_name)
      studioTimeZones.set(studio.id, studio.timezone)
    }
  }
  const currentClassTypeRows = allCurrentClassTypeRows.filter((row) =>
    isReportablePtsClass(row, studioTimeZones.get(row.studio_id)) &&
    hasHistoricalPartyEvidence(row)
  )
  // A failed Daily Sales import must not hide successfully imported classes.
  // Fill only absent studio/dates; existing daily and historical facts retain
  // precedence, and product detail is reconciled separately below.
  const missingClassDays = new Map<string, DailyOperationsRow>()
  for (const row of currentClassTypeRows) {
    if (!row.event_date) continue
    const key = `${row.studio_id}:${row.event_date}`
    if (dailyRowsByStudioDate.has(key)) continue
    const day = missingClassDays.get(key) ?? {
      studio_id: row.studio_id, report_date: row.event_date,
      class_event_count: 0, seats_sold: 0, capacity: 0,
      class_sales: 0, fee_sales: 0, product_sales: 0,
      food_and_beverage_sales: 0, other_product_sales: 0,
      unmapped_product_sales: 0, total_sales: 0,
    }
    day.class_event_count = numberValue(day.class_event_count) + 1
    day.seats_sold = numberValue(day.seats_sold) + numberValue(row.seats_sold)
    day.capacity = numberValue(day.capacity) + numberValue(row.capacity)
    day.class_sales = numberValue(day.class_sales) + numberValue(row.class_sales)
    day.fee_sales = numberValue(day.fee_sales) + numberValue(row.fee_sales)
    day.product_sales = numberValue(day.product_sales) + numberValue(row.product_sales)
    day.total_sales = numberValue(day.total_sales) + numberValue(row.net_sales)
    missingClassDays.set(key, day)
  }
  dailyRows.push(...missingClassDays.values())
  const classTypeRows = [
    ...((historicalClassTypesResult.data ?? []) as ClassTypeRow[]).filter(
      (row) => !currentClassStudioDates.has(`${row.studio_id}:${row.report_date}`)
    ),
    ...currentClassTypeRows,
  ]

  const dailyMap = new Map<
    string,
    OperationsDashboardData["daily"][number] & { capacity: number }
  >()
  const studioDailyMap = new Map<number, Map<string, number>>()
  const studioTotalsMap = new Map<
    number,
    { totalSales: number; seatsSold: number }
  >()
  const studioFoodBeverageMap = new Map<
    number,
    { foodBeverageSales: number; totalSales: number }
  >()
  const sourceFoodBeverageByStudioDate = new Map<string, number>()

  for (const row of dailyRows) {
    const current = dailyMap.get(row.report_date) ?? {
      date: row.report_date,
      totalSales: 0,
      classSales: 0,
      foodBeverageSales: 0,
      merchandiseSales: 0,
      seatsSold: 0,
      capacity: 0,
      revenuePerSeat: 0,
      foodBeveragePerSeat: 0,
      laborCost: null,
      laborPercent: null,
      cogsLaborCost: null,
      cogsLaborPercent: null,
      overheadLaborCost: null,
      overheadLaborPercent: null,
    }
    current.totalSales += numberValue(row.total_sales)
    current.classSales += numberValue(row.class_sales)
    current.foodBeverageSales += numberValue(row.food_and_beverage_sales)
    current.merchandiseSales +=
      numberValue(row.other_product_sales) +
      numberValue(row.unmapped_product_sales)
    current.seatsSold += numberValue(row.seats_sold)
    current.capacity += numberValue(row.capacity)
    dailyMap.set(row.report_date, current)

    const studioDays =
      studioDailyMap.get(row.studio_id) ?? new Map<string, number>()
    studioDays.set(
      row.report_date,
      (studioDays.get(row.report_date) ?? 0) + numberValue(row.total_sales)
    )
    studioDailyMap.set(row.studio_id, studioDays)

    const studioTotals = studioTotalsMap.get(row.studio_id) ?? {
      totalSales: 0,
      seatsSold: 0,
    }
    studioTotals.totalSales += numberValue(row.total_sales)
    studioTotals.seatsSold += numberValue(row.seats_sold)
    studioTotalsMap.set(row.studio_id, studioTotals)

    const studioFoodBeverage = studioFoodBeverageMap.get(row.studio_id) ?? {
      foodBeverageSales: 0,
      totalSales: 0,
    }
    studioFoodBeverage.foodBeverageSales += numberValue(
      row.food_and_beverage_sales
    )
    studioFoodBeverage.totalSales += numberValue(row.total_sales)
    studioFoodBeverageMap.set(row.studio_id, studioFoodBeverage)
    sourceFoodBeverageByStudioDate.set(
      `${row.studio_id}:${row.report_date}`,
      numberValue(row.food_and_beverage_sales)
    )
  }

  const laborByDate = new Map<string, { total: number; cogs: number; overhead: number }>()
  for (const row of laborResult.daily) {
    const labor = laborByDate.get(row.date) ?? { total: 0, cogs: 0, overhead: 0 }
    labor.total += row.totalCost
    labor.cogs += row.cogsCost
    labor.overhead += row.overheadCost
    laborByDate.set(row.date, labor)
  }
  for (const [reportDate, labor] of laborByDate) {
    const day = dailyMap.get(reportDate)
    if (!day) continue
    day.laborCost = labor.total
    day.laborPercent = day.totalSales > 0 ? labor.total / day.totalSales * 100 : null
    day.cogsLaborCost = labor.cogs
    day.cogsLaborPercent = day.totalSales > 0 ? labor.cogs / day.totalSales * 100 : null
    day.overheadLaborCost = labor.overhead
    day.overheadLaborPercent = day.totalSales > 0 ? labor.overhead / day.totalSales * 100 : null
  }

  // Product Sales is the auditable item-level source for F&B. When detail is
  // available for a studio/date, replace the summary amount so the KPI and
  // product drill-down reconcile. Preserve the summary fallback when product
  // detail has not been loaded for that studio/date.
  const detailedFoodBeverageByStudioDate = new Map<string, number>()
  for (const row of productRows) {
    const key = `${row.studio_id}:${row.report_date}`
    detailedFoodBeverageByStudioDate.set(
      key,
      (detailedFoodBeverageByStudioDate.get(key) ?? 0) +
        numberValue(row.net_sales)
    )
  }
  for (const [key, detailedSales] of detailedFoodBeverageByStudioDate) {
    const [studioIdText, reportDate] = key.split(":")
    const currentStudioId = Number(studioIdText)
    const difference =
      detailedSales - (sourceFoodBeverageByStudioDate.get(key) ?? 0)
    const day = dailyMap.get(reportDate)
    if (day) day.foodBeverageSales += difference
    const studioFoodBeverage = studioFoodBeverageMap.get(currentStudioId)
    if (studioFoodBeverage) {
      studioFoodBeverage.foodBeverageSales += difference
    }
  }

  const foodBeverageMap = new Map<
    string,
    OperationsDashboardData["foodBeverage"][number]
  >()
  const candleSales = candleRows.reduce(
    (sum, row) => sum + numberValue(row.net_sales),
    0
  )
  const candleQuantity = candleRows.reduce(
    (sum, row) => sum + numberValue(row.quantity),
    0
  )
  const artSuppliesSales = artSuppliesRows.reduce(
    (sum, row) => sum + numberValue(row.net_sales),
    0
  )
  const artSuppliesQuantity = artSuppliesRows.reduce(
    (sum, row) => sum + numberValue(row.quantity),
    0
  )
  const foodSales = foodRows.reduce(
    (sum, row) => sum + numberValue(row.net_sales),
    0
  )
  const foodQuantity = foodRows.reduce(
    (sum, row) => sum + numberValue(row.quantity),
    0
  )
  const productGroupSales = (name: string) => allProductRows
    .filter((row) => row.product_group?.trim().toLowerCase() === name.toLowerCase())
    .filter((row) => numberValue(row.net_sales) !== 0 || !/pre[\s-]*order/.test([row.subcategory, row.item_name].filter(Boolean).join(" ").toLowerCase()))
    .reduce((sum, row) => sum + numberValue(row.net_sales), 0)
  // The PTS Sales Report has a dedicated non-class export containing the exact
  // items entered without a class. Do not use the broader Product Sales range
  // history here because it is authoritative for product reporting, not class
  // association. currentProductRows comes only from that non-class export view.
  const noClassSales = currentProductRows.reduce(
    (sum, row) => sum + numberValue(row.net_sales),
    0
  )

  for (const row of productRows) {
    if (row.department !== "Food & Beverage") continue

    const sales = numberValue(row.net_sales)
    const quantity = numberValue(row.quantity)
    const subcategory =
      row.product_group || row.subcategory || "Uncategorized"
    const group = foodBeverageMap.get(subcategory) ?? {
      subcategory,
      sales: 0,
      quantity: 0,
      share: 0,
      items: [],
    }
    group.sales += sales
    group.quantity += quantity
    const itemName = row.item_name || "Unnamed item"
    const item = group.items.find((candidate) => candidate.name === itemName)
    if (item) {
      item.sales += sales
      item.quantity += quantity
    } else {
      group.items.push({ name: itemName, sales, quantity })
    }
    foodBeverageMap.set(subcategory, group)
  }

  const classTypeMap = new Map<
    string,
    OperationsDashboardData["classTypes"][number]
  >()
  for (const row of classTypeRows) {
    const name = row.reporting_class_type
    const group = classTypeMap.get(name) ?? {
      name,
      events: 0,
      seatsSold: 0,
      classSales: 0,
      feeSales: 0,
    }
    group.events += row.class_event_count === undefined
      ? 1
      : numberValue(row.class_event_count)
    group.seatsSold += numberValue(row.seats_sold)
    group.classSales += numberValue(row.class_sales)
    group.feeSales += numberValue(row.fee_sales)
    classTypeMap.set(name, group)
  }
  const privateParty = classTypeMap.get("Private Party")
  const mobileEvents = classTypeMap.get("Mobile Events")

  const daily = [...dailyMap.values()]
    .map((row) => ({
      date: row.date,
      totalSales: row.totalSales,
      classSales: row.classSales,
      foodBeverageSales: row.foodBeverageSales,
      merchandiseSales: row.merchandiseSales,
      seatsSold: row.seatsSold,
      revenuePerSeat: row.seatsSold ? row.totalSales / row.seatsSold : 0,
      foodBeveragePerSeat: row.seatsSold
        ? row.foodBeverageSales / row.seatsSold
        : 0,
      laborCost: row.laborCost,
      laborPercent: row.laborPercent,
      cogsLaborCost: row.cogsLaborCost,
      cogsLaborPercent: row.cogsLaborPercent,
      overheadLaborCost: row.overheadLaborCost,
      overheadLaborPercent: row.overheadLaborPercent,
    }))
    .sort((a, b) => a.date.localeCompare(b.date))

  const totals = [...dailyMap.values()].reduce(
    (sum, row) => ({
      totalSales: sum.totalSales + row.totalSales,
      classSales: sum.classSales + row.classSales,
      foodBeverageSales: sum.foodBeverageSales + row.foodBeverageSales,
      merchandiseSales: sum.merchandiseSales + row.merchandiseSales,
      seatsSold: sum.seatsSold + row.seatsSold,
      capacity: sum.capacity + row.capacity,
    }),
    {
      totalSales: 0,
      classSales: 0,
      foodBeverageSales: 0,
      merchandiseSales: 0,
      seatsSold: 0,
      capacity: 0,
    }
  )
  const leadTimeTotals = classLeadTimeRows.reduce(
    (sum, row) => {
      const seats = numberValue(row.seats_sold)
      return {
        weightedDays:
          sum.weightedDays + numberValue(row.lead_time_average) * seats,
        seats: sum.seats + seats,
      }
    },
    { weightedDays: 0, seats: 0 }
  )
  const foodBeverage = [...foodBeverageMap.values()]
    .map((group) => ({
      ...group,
      share: totals.foodBeverageSales
        ? (group.sales / totals.foodBeverageSales) * 100
        : 0,
      items: group.items.sort((a, b) => b.sales - a.sales),
    }))
    .sort((a, b) => b.sales - a.sales)
  const studioSales = [...studioDailyMap.entries()]
    .map(([currentStudioId, studioDays]) => {
      const studioFoodBeverage = studioFoodBeverageMap.get(currentStudioId)
      const studioTotals = studioTotalsMap.get(currentStudioId)
      const leadRows = classLeadTimeRows.filter((row) => row.studio_id === currentStudioId)
      const leadSeats = leadRows.reduce((sum, row) => sum + numberValue(row.seats_sold), 0)

      return {
        studioId: currentStudioId,
        studioName:
          studioNames.get(currentStudioId) ?? `Studio ${currentStudioId}`,
        totalSales: studioTotals?.totalSales ?? 0,
        seatsSold: studioTotals?.seatsSold ?? 0,
        foodBeverageSales: studioFoodBeverage?.foodBeverageSales ?? 0,
        revenuePerSeat: studioTotals?.seatsSold ? studioTotals.totalSales / studioTotals.seatsSold : null,
        averageLeadTime: leadSeats ? leadRows.reduce((sum, row) => sum + numberValue(row.lead_time_average) * numberValue(row.seats_sold), 0) / leadSeats : null,
        foodBeverageShare: studioFoodBeverage?.totalSales
          ? (studioFoodBeverage.foodBeverageSales /
              studioFoodBeverage.totalSales) *
            100
          : 0,
        daily: [...studioDays.entries()]
          .map(([date, totalSales]) => ({ date, totalSales }))
          .sort((a, b) => a.date.localeCompare(b.date)),
      }
    })
    .sort((a, b) => a.studioName.localeCompare(b.studioName))

  // Reuse reconciled source rows so card breakdowns follow portfolio definitions.
  // Retain studios with product/class evidence even when their daily sales are absent.
  const metricStudioIds = new Set([
    ...studioIds,
    ...allProductRows.map((row) => row.studio_id),
    ...allCurrentClassTypeRows.map((row) => row.studio_id),
    ...classTypeRows.map((row) => row.studio_id),
  ])
  const studioKpis = [...metricStudioIds].map((id) => {
    const summary = studioSales.find((studio) => studio.studioId === id)
    const days = dailyRows.filter((row) => row.studio_id === id)
    const hasProducts = allProductRows.some((row) => row.studio_id === id)
    const hasClasses = allCurrentClassTypeRows.some((row) => row.studio_id === id) || classTypeRows.some((row) => row.studio_id === id)
    const productSales = (rows: ProductRow[]) => hasProducts
      ? rows.filter((row) => row.studio_id === id).reduce((sum, row) => sum + numberValue(row.net_sales), 0)
      : null
    const eventCount = (name: string) => hasClasses
      ? classTypeRows.filter((row) => row.studio_id === id && row.reporting_class_type === name).reduce((sum, row) => sum + (row.class_event_count === undefined ? 1 : numberValue(row.class_event_count)), 0)
      : null
    return {
      studioId: id,
      values: {
        totalSales: summary?.totalSales ?? null,
        classSales: days.length ? days.reduce((sum, row) => sum + numberValue(row.class_sales), 0) : null,
        seatsSold: summary?.seatsSold ?? null,
        averageLeadTime: summary?.averageLeadTime ?? null,
        foodBeverageSales: summary?.foodBeverageSales ?? null,
        foodSales: productSales(foodRows),
        foodBeverageShare: summary?.totalSales ? summary.foodBeverageShare : null,
        foodBeveragePerSeat: summary?.seatsSold ? summary.foodBeverageSales / summary.seatsSold : null,
        revenuePerSeat: summary?.revenuePerSeat ?? null,
        candleSales: productSales(candleRows),
        artSuppliesSales: productSales(artSuppliesRows),
        averageDailySales: summary?.daily.length ? summary.totalSales / summary.daily.length : null,
        privatePartyEvents: eventCount("Private Party"),
        mobileEventCount: eventCount("Mobile Events"),
      },
    }
  })

  return {
    studioKpis,
    period: {
      startDate: periodStart,
      endDate: periodEnd,
      days:
        Math.round(
          (Date.parse(periodEnd) - Date.parse(periodStart)) / 86_400_000
        ) + 1,
    },
    kpis: {
      ...totals,
      candleSales,
      candleQuantity,
      artSuppliesSales,
      artSuppliesQuantity,
      foodSales,
      foodQuantity,
      liquorSales: productGroupSales("Liquor"),
      wineSales: productGroupSales("Wine"),
      beerSales: productGroupSales("Beer"),
      miscDrinksSales: productGroupSales("Misc Drinks"),
      alcoholSpecialSales: productGroupSales("Alcohol Special"),
      recordedVideosSales: productGroupSales("Recorded Videos"),
      framesSales: productGroupSales("Frames"),
      thpkSales: productGroupSales("THPK"),
      miscProductSales: productGroupSales("Misc"),
      regularSales: (classTypeMap.get("Regular")?.classSales ?? 0) + (classTypeMap.get("Regular")?.feeSales ?? 0),
      littleBrushesSales: (classTypeMap.get("Little Brushes")?.classSales ?? 0) + (classTypeMap.get("Little Brushes")?.feeSales ?? 0),
      paintItForwardSales: (classTypeMap.get("Paint it Forward")?.classSales ?? 0) + (classTypeMap.get("Paint it Forward")?.feeSales ?? 0),
      privatePartySales: (privateParty?.classSales ?? 0) + (privateParty?.feeSales ?? 0),
      mobileEventSales: (mobileEvents?.classSales ?? 0) + (mobileEvents?.feeSales ?? 0),
      noClassSales,
      foodBeverageShare: totals.totalSales
        ? (totals.foodBeverageSales / totals.totalSales) * 100
        : 0,
      revenuePerSeat: totals.seatsSold
        ? totals.totalSales / totals.seatsSold
        : 0,
      foodBeveragePerSeat: totals.seatsSold
        ? totals.foodBeverageSales / totals.seatsSold
        : 0,
      attendancePercent: totals.capacity
        ? (totals.seatsSold / totals.capacity) * 100
        : 0,
      averageLeadTime: leadTimeTotals.seats
        ? leadTimeTotals.weightedDays / leadTimeTotals.seats
        : 0,
      privatePartyEvents: privateParty?.events ?? 0,
      privatePartyAverageSeats: privateParty?.events
        ? privateParty.seatsSold / privateParty.events
        : 0,
      privatePartyAverageRevenue: privateParty?.events
        ? (privateParty.classSales + privateParty.feeSales) / privateParty.events
        : 0,
      mobileEventCount: mobileEvents?.events ?? 0,
      mobileEventAverageSeats: mobileEvents?.events
        ? mobileEvents.seatsSold / mobileEvents.events
        : 0,
      mobileEventAverageRevenue: mobileEvents?.events
        ? (mobileEvents.classSales + mobileEvents.feeSales) / mobileEvents.events
        : 0,
      averageDailySales: daily.length ? totals.totalSales / daily.length : 0,
    },
    daily,
    studioSales,
    classTypes: [...classTypeMap.values()].sort(
      (a, b) => b.classSales - a.classSales
    ),
    foodBeverage,
  }
}

const shiftIsoDate = (value: string, days: number) => {
  const date = new Date(`${value}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export async function getOperationsDashboardWithComparison(
  studioId?: string,
  startDate?: string,
  endDate?: string,
  comparisonMode: "previous" | "priorYearWeek" | "custom" = "previous",
  customComparisonStart?: string,
  customComparisonEnd?: string,
  allowedStudioIds: number[] = []
): Promise<OperationsDashboardData> {
  assertStudioAccess({ allowedStudioIds }, studioId)
  const current = await getOperationsDashboard(studioId, startDate, endDate, allowedStudioIds)
  const duration = current.period.days
  const useCustomComparison =
    comparisonMode === "custom" &&
    Boolean(customComparisonStart && customComparisonEnd)
  const comparisonEnd = useCustomComparison
    ? customComparisonEnd!
    : comparisonMode === "priorYearWeek"
      ? shiftIsoDate(current.period.endDate, -364)
      : shiftIsoDate(current.period.startDate, -1)
  const comparisonStart = useCustomComparison
    ? customComparisonStart!
    : comparisonMode === "priorYearWeek"
      ? shiftIsoDate(current.period.startDate, -364)
      : shiftIsoDate(comparisonEnd, -(duration - 1))
  const previous = await getOperationsDashboard(
    studioId,
    comparisonStart,
    comparisonEnd,
    allowedStudioIds
  )
  const changes: OperationsDashboardData["comparison"] extends infer T
    ? T extends { changes: infer C }
      ? C
      : never
    : never = {}

  for (const key of Object.keys(current.kpis) as Array<keyof typeof current.kpis>) {
    const currentValue = current.kpis[key]
    const previousValue = previous.kpis[key]
    changes[key] = {
      absolute: currentValue - previousValue,
      percent: previousValue
        ? ((currentValue - previousValue) / Math.abs(previousValue)) * 100
        : null,
    }
  }

  return {
    ...current,
    comparison: {
      label:
        useCustomComparison
          ? "Custom comparison"
          : comparisonMode === "priorYearWeek"
          ? "Same weekdays last year"
          : "Previous period",
      period: { startDate: comparisonStart, endDate: comparisonEnd },
      kpis: previous.kpis,
      changes,
    },
  }
}

export async function getDailyOperatingDetail(
  studioId: number | undefined,
  date: string,
  allowedStudioIds: number[] = []
): Promise<DailyOperatingDetailData> {
  assertStudioAccess({ allowedStudioIds }, studioId)
  let classesQuery = supabase
    .from("pts_class_sales_reporting")
    .select(
      "id,studio_id,painting,class_time,room,source_class_type,reporting_class_type,seats_sold,capacity,lead_time_average,source_class_sales,third_party_sales,class_sales,product_sales,fee_sales,net_sales"
    )
    .eq("event_date", date)
    .order("class_time", { ascending: true })
    .order("id")
  let studiosQuery = supabase.from("studios").select("id,studio_name,timezone")

  if (studioId) {
    classesQuery = classesQuery.eq("studio_id", studioId)
    studiosQuery = studiosQuery.eq("id", studioId)
  }
  if (!studioId && allowedStudioIds) {
    classesQuery = classesQuery.in("studio_id", allowedStudioIds)
    studiosQuery = studiosQuery.in("id", allowedStudioIds)
  }
  let operationsQuery = supabase
    .from("pts_daily_operations_reporting")
    .select(
      "studio_id,seats_sold:class_reported_seats_sold,food_and_beverage_sales,total_sales:class_reported_net_sales"
    )
    .eq("report_date", date)
  if (studioId) operationsQuery = operationsQuery.eq("studio_id", studioId)
  else if (allowedStudioIds) operationsQuery = operationsQuery.in("studio_id", allowedStudioIds)

  const [classesResult, studioResult, operationsResult, laborResult] = await Promise.all([
    fetchAllRows(classesQuery),
    fetchAllRows(studiosQuery.order("studio_name").order("id")),
    fetchAllRows(operationsQuery.order("studio_id")),
    getHomebaseLabor(studioId?.toString(), date, date, allowedStudioIds ?? []),
  ])

  if (classesResult.error) throw classesResult.error
  if (studioResult.error) throw studioResult.error
  if (operationsResult.error) throw operationsResult.error

  const detailStudioTimeZones = new Map(
    (studioResult.data ?? []).map((studio) => [studio.id, studio.timezone])
  )
  const rows = ((classesResult.data ?? []) as ClassDetailRow[])
    .filter((row) =>
      isReportablePtsClass(row, detailStudioTimeZones.get(row.studio_id)) &&
      hasHistoricalPartyEvidence(row)
    )
    .map((row) => {
    const seatsSold = numberValue(row.seats_sold)
    const capacity = numberValue(row.capacity)

    return {
      studioId: row.studio_id,
      class: {
      id: row.id,
      painting: row.painting || "Untitled class",
      classTime: row.class_time,
      room: row.room || "—",
      sourceClassType: row.source_class_type || "Unspecified",
      reportingClassType: row.reporting_class_type,
      seatsSold,
      capacity,
      percentFull: capacity ? (seatsSold / capacity) * 100 : 0,
      leadTimeAverage:
        row.lead_time_average === null ? null : numberValue(row.lead_time_average),
      ptsClassSales: numberValue(row.source_class_sales),
      classpopSales: numberValue(row.third_party_sales),
      classSales: numberValue(row.class_sales),
      productSales: numberValue(row.product_sales),
      feeSales: numberValue(row.fee_sales),
      netSales: numberValue(row.net_sales),
      },
    }
  })
  const operationsRows = (operationsResult.data ?? []) as DailyDetailOperationsRow[]
  const calculateTotals = (
    classes: DailyOperatingDetailData["studios"][number]["classes"],
    operationsRowsForStudio: DailyDetailOperationsRow[],
    laborRowsForStudio: typeof laborResult.daily
  ) => {
    const totals = classes.reduce(
    (sum, row) => ({
      classes: sum.classes + 1,
      seatsSold: sum.seatsSold + row.seatsSold,
      capacity: sum.capacity + row.capacity,
      ptsClassSales: sum.ptsClassSales + row.ptsClassSales,
      classpopSales: sum.classpopSales + row.classpopSales,
      classSales: sum.classSales + row.classSales,
      netSales: sum.netSales + row.netSales,
    }),
    {
      classes: 0,
      seatsSold: 0,
      capacity: 0,
      ptsClassSales: 0,
      classpopSales: 0,
      classSales: 0,
      netSales: 0,
    }
  )
    const leadTime = classes.reduce(
      (sum, row) => {
        if (row.leadTimeAverage === null || row.seatsSold <= 0) return sum
        return {
          weightedDays:
            sum.weightedDays + row.leadTimeAverage * row.seatsSold,
          seats: sum.seats + row.seatsSold,
        }
      },
      { weightedDays: 0, seats: 0 }
    )
    const operations = operationsRowsForStudio.reduce(
      (sum, row) => ({
        seatsSold: sum.seatsSold + numberValue(row.seats_sold),
        foodBeverageSales:
          sum.foodBeverageSales + numberValue(row.food_and_beverage_sales),
        totalSales: sum.totalSales + numberValue(row.total_sales),
      }),
      { seatsSold: 0, foodBeverageSales: 0, totalSales: 0 }
    )
    const labor = laborRowsForStudio.reduce(
      (sum, row) => ({
        actualHours: sum.actualHours + row.actualHours,
        cogsCost: sum.cogsCost + row.cogsCost,
        overheadCost: sum.overheadCost + row.overheadCost,
        totalCost: sum.totalCost + row.totalCost,
      }),
      { actualHours: 0, cogsCost: 0, overheadCost: 0, totalCost: 0 }
    )
    return {
      ...totals,
      percentFull: totals.capacity ? (totals.seatsSold / totals.capacity) * 100 : 0,
      averageLeadTime: leadTime.seats
        ? leadTime.weightedDays / leadTime.seats
        : null,
      foodBeverageSales: operations.foodBeverageSales,
      revenuePerSeat: operations.seatsSold
        ? operations.totalSales / operations.seatsSold
        : 0,
      actualLaborHours: labor.actualHours,
      cogsLaborCost: labor.cogsCost,
      cogsLaborPercent: operations.totalSales
        ? (labor.cogsCost / operations.totalSales) * 100
        : null,
      overheadLaborCost: labor.overheadCost,
      overheadLaborPercent: operations.totalSales
        ? (labor.overheadCost / operations.totalSales) * 100
        : null,
      totalLaborCost: labor.totalCost,
      totalLaborPercent: operations.totalSales
        ? (labor.totalCost / operations.totalSales) * 100
        : null,
    }
  }
  const studios = (studioResult.data ?? []).map((studio) => {
    const classes = rows
      .filter((row) => row.studioId === studio.id)
      .map((row) => row.class)
    return {
      id: studio.id,
      name: studio.studio_name,
      totals: calculateTotals(
        classes,
        operationsRows.filter((row) => row.studio_id === studio.id),
        laborResult.daily.filter((row) => row.studioId === studio.id)
      ),
      classes,
    }
  })
  const allClasses = studios.flatMap((studio) => studio.classes)

  return {
    date,
    totals: calculateTotals(allClasses, operationsRows, laborResult.daily),
    studios,
  }
}

async function getProductGroupSalesDetail(
  productGroup: string,
  unnamedItem: string,
  studioId: number | undefined,
  startDate: string,
  endDate: string,
  allowedStudioIds: number[] = []
): Promise<CandleSalesDetailData> {
  assertStudioAccess({ allowedStudioIds }, studioId)
  let studiosQuery = supabase.from("studios").select("id,studio_name")

  if (studioId) {
    studiosQuery = studiosQuery.eq("id", studioId)
  } else if (allowedStudioIds) {
    studiosQuery = studiosQuery.in("id", allowedStudioIds)
  }

  const [currentRows, historicalRows, studiosResult] = await Promise.all([
    getPagedProductRows(
      "pts_product_sales_reporting",
      startDate,
      endDate,
      studioId?.toString(),
      allowedStudioIds
    ),
    getPagedProductRows(
      "pts_product_sales_daily_reporting",
      startDate,
      endDate,
      studioId?.toString(),
      allowedStudioIds
    ),
    fetchAllRows(studiosQuery.order("studio_name").order("id")),
  ])
  if (studiosResult.error) throw studiosResult.error

  const rows = selectProductRows(historicalRows, currentRows).filter(
    (row) => {
      const label = [row.subcategory, row.item_name]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
      return (
        row.product_group === productGroup &&
        (numberValue(row.net_sales) !== 0 || !/pre[\s-]*order/.test(label))
      )
    }
  )
  const studios = (studiosResult.data ?? []).map((studio) => {
    const items = rows
      .filter((row) => row.studio_id === studio.id)
      .map((row) => ({
        date: row.report_date,
        name: row.item_name || unnamedItem,
        subcategory: row.subcategory || "—",
        quantity: numberValue(row.quantity),
        sales: numberValue(row.net_sales),
      }))
    return {
      id: studio.id,
      name: studio.studio_name,
      sales: items.reduce((sum, item) => sum + item.sales, 0),
      quantity: items.reduce((sum, item) => sum + item.quantity, 0),
      items,
    }
  })

  return {
    period: { startDate, endDate },
    totals: {
      sales: studios.reduce((sum, studio) => sum + studio.sales, 0),
      quantity: studios.reduce((sum, studio) => sum + studio.quantity, 0),
    },
    studios,
  }
}

export function getCandleSalesDetail(
  studioId: number | undefined,
  startDate: string,
  endDate: string,
  allowedStudioIds: number[] = []
) {
  return getProductGroupSalesDetail(
    "Candles",
    "Unnamed candle",
    studioId,
    startDate,
    endDate,
    allowedStudioIds
  )
}

export function getArtSuppliesSalesDetail(
  studioId: number | undefined,
  startDate: string,
  endDate: string,
  allowedStudioIds: number[] = []
) {
  return getProductGroupSalesDetail(
    "Art Supplies",
    "Unnamed art supply",
    studioId,
    startDate,
    endDate,
    allowedStudioIds
  )
}

export async function getClassEventSalesDetail(
  reportingClassType: "Private Party" | "Mobile Events",
  studioId: number | undefined,
  startDate: string,
  endDate: string,
  allowedStudioIds: number[] = []
): Promise<ClassEventSalesDetailData> {
  assertStudioAccess({ allowedStudioIds }, studioId)
  let classesQuery = supabase
    .from("pts_class_sales_reporting")
    .select(
      "id,studio_id,event_date,painting,class_time,room,source_class_type,seats_sold,capacity,class_sales,fee_sales,net_sales"
    )
    .eq("reporting_class_type", reportingClassType)
    .gte("event_date", startDate)
    .lte("event_date", endDate)
    .order("event_date", { ascending: false })
    .order("id")
  let studiosQuery = supabase.from("studios").select("id,studio_name,timezone")

  if (studioId) {
    classesQuery = classesQuery.eq("studio_id", studioId)
    studiosQuery = studiosQuery.eq("id", studioId)
  }
  if (!studioId && allowedStudioIds) {
    classesQuery = classesQuery.in("studio_id", allowedStudioIds)
    studiosQuery = studiosQuery.in("id", allowedStudioIds)
  }

  const [classesResult, studiosResult] = await Promise.all([
    fetchAllRows(classesQuery),
    fetchAllRows(studiosQuery.order("studio_name").order("id")),
  ])
  if (classesResult.error) throw classesResult.error
  if (studiosResult.error) throw studiosResult.error

  const studioTimeZones = new Map(
    (studiosResult.data ?? []).map((studio) => [studio.id, studio.timezone])
  )
  const rows = ((classesResult.data ?? []) as ClassEventDetailRow[])
    .filter((row) =>
      isReportablePtsClass(row, studioTimeZones.get(row.studio_id)) &&
      hasHistoricalPartyEvidence({ ...row, reporting_class_type: reportingClassType })
    )
  const studios = (studiosResult.data ?? []).map((studio) => {
    const classes = rows
      .filter((row) => row.studio_id === studio.id)
      .map((row) => ({
        id: row.id,
        date: row.event_date,
        painting: row.painting || "Untitled event",
        classTime: row.class_time,
        room: row.room || "—",
        sourceClassType: row.source_class_type || reportingClassType,
        seatsSold: numberValue(row.seats_sold),
        capacity: numberValue(row.capacity),
        revenue: numberValue(row.class_sales) + numberValue(row.fee_sales),
      }))

    return {
      id: studio.id,
      name: studio.studio_name,
      events: classes.length,
      seatsSold: classes.reduce((sum, item) => sum + item.seatsSold, 0),
      revenue: classes.reduce((sum, item) => sum + item.revenue, 0),
      classes,
    }
  })

  return {
    period: { startDate, endDate },
    totals: {
      events: studios.reduce((sum, studio) => sum + studio.events, 0),
      seatsSold: studios.reduce((sum, studio) => sum + studio.seatsSold, 0),
      revenue: studios.reduce((sum, studio) => sum + studio.revenue, 0),
    },
    studios,
  }
}
