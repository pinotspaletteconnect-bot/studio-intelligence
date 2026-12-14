import { describe, expect, it, vi } from "vitest"
import { summarizeEulerityMarketing } from "@/lib/eulerity-marketing-summary"
import { warehouse } from "./warehouse"
import { getMarketingDashboard } from "@/lib/services/marketing"
import { GET } from "@/app/api/marketing/summary/route"
import { NextRequest } from "next/server"
import { getUserAccessContext } from "@/lib/auth/session"

const state = vi.hoisted(() => ({ client: null as unknown }))
vi.mock("@/lib/supabase/server", () => ({ get supabase() { return state.client } }))
vi.mock("@/lib/auth/session", () => ({ getUserAccessContext: vi.fn() }))
vi.mock("@/lib/services/marketing-strategy-changes", () => ({ getMarketingStrategyChanges: async () => [] }))

describe("Marketing source date alignment", () => {
  it.each([
    ["2026-12-12", "2026-12-13"],
    ["2026-11-30", "2026-12-01"],
    ["2026-12-31", "2027-01-01"],
  ])("filters and bins delivery %s rather than ingestion %s", async (delivery, ingestion) => {
    const db = warehouse({ studios: [{ id: 1, studio_name: "One" }], meta_ads_daily: [
      { id: 1, studio_id: 1, date_start: delivery, integration_date: ingestion, spend: "17.48", clicks: 69, impressions: 2552, account_id: "a", campaign_id: "c" },
      { id: 2, studio_id: 1, date_start: ingestion, integration_date: ingestion, spend: "7.83", clicks: 34, impressions: 1253, account_id: "a", campaign_id: "c" },
      { id: 3, studio_id: 5, date_start: delivery, integration_date: ingestion, spend: "999", account_id: "other", campaign_id: "other" },
    ] }, 1)
    state.client = db.client
    const result = await getMarketingDashboard("all", delivery, delivery, [1])
    expect(result.trends).toHaveLength(1)
    expect(result.trends[0]).toMatchObject({ date: delivery, metaSpend: 17.48 })
    expect(result.channels.find(c => c.key === "meta")?.spend).toBe(17.48)
    expect(result.metaCampaigns[0].spend).toBe(17.48)
    expect(result.kpis.paidSpend).toBe(17.48)
    const next = await getMarketingDashboard("all", ingestion, ingestion, [1])
    expect(next.trends[0]).toMatchObject({ date: ingestion, metaSpend: 7.83 })
    for (const url of db.requests.filter(url => url.pathname.endsWith("meta_ads_daily"))) {
      expect(url.searchParams.has("integration_date")).toBe(false)
      expect(url.searchParams.get("studio_id")).toBe("in.(1)")
    }
  })
  it("serves the corrected model through the authenticated Marketing summary endpoint", async () => {
    vi.mocked(getUserAccessContext).mockResolvedValue({ organizationId: 1, role: "owner", allowedStudioIds: [1], onboardingComplete: true, legalAccepted: true } as Awaited<ReturnType<typeof getUserAccessContext>>)
    state.client = warehouse({ studios: [{id:1,studio_name:"One"}],
      meta_ads_daily: [{id:1,studio_id:1,date_start:"2026-12-13",integration_date:"2026-12-14",spend:"9.61",clicks:43,impressions:1771}],
      eulerity_daily_metrics: [{studio_id:1,report_date:"2026-12-13",spend_total:"44.35",clicks_total:105,impressions_total:2311,spend_social:null}],
    }).client
    const response = await GET(new NextRequest("https://sasha.invalid/api/marketing/summary?studioId=1&startDate=2026-12-13&endDate=2026-12-13"))
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.trends[0].metaSpend).toBe(9.61)
    expect(body.eulerityTotals.spend).toBe(44.35)
    expect(body.eulerityChannels[0].spend).toBeNull()
    const denied = await GET(new NextRequest("https://sasha.invalid/api/marketing/summary?studioId=5&startDate=2026-12-13&endDate=2026-12-13"))
    expect(denied.status).toBe(403)
  })
})

describe("Eulerity reported total versus channel availability", () => {
  const row = { spend_total: "44.35", impressions_total: 2311, clicks_total: 105,
    spend_social: null, impressions_social: 1000, clicks_social: 50 }
  it("preserves real total when channel spend is unknown", () => {
    const result = summarizeEulerityMarketing([row])
    expect(result.totals.spend).toBe(44.35)
    expect(result.channels[0]).toMatchObject({ spend: null, cpc: null, cpm: null, spendShare: null, clicks: 50, costRows: 0, rows: 1 })
  })
  it("does not combine partial costs with full-period denominators", () => {
    const result = summarizeEulerityMarketing([{ ...row, spend_social: 10 }, row])
    expect(result.totals.spend).toBe(88.7)
    expect(result.channels[0]).toMatchObject({ spend: null, cpc: null, cpm: null, spendShare: null, clicks: 100, costRows: 1, rows: 2 })
  })
  it("distinguishes explicit source zero from unknown and undefined rates", () => {
    const result = summarizeEulerityMarketing([{ ...row, spend_total: 0, spend_social: 0 }])
    expect(result.channels[0]).toMatchObject({ spend: 0, cpc: 0, cpm: 0, spendShare: null })
    expect(summarizeEulerityMarketing([{ ...row, spend_social: 0, clicks_social: 0 }]).channels[0].cpc).toBeNull()
    expect(summarizeEulerityMarketing([]).totals.spend).toBeNull()
  })
  it.each([1, 2, 3, 4])("scopes reported totals to selected studio %s", async studio => {
    state.client = warehouse({ studios: [1,2,3,4,5].map(id => ({ id, studio_name: String(id) })),
      eulerity_daily_metrics: [1,2,3,4,5].map(id => ({ ...row, studio_id: id, report_date: "2026-12-13", spend_total: id * 10 })) }).client
    const result = await getMarketingDashboard(String(studio), "2026-12-13", "2026-12-13", [1,2,3,4])
    expect(result.eulerityTotals.spend).toBe(studio * 10)
    expect(result.eulerityChannels[0].spend).toBeNull()
  })
})
