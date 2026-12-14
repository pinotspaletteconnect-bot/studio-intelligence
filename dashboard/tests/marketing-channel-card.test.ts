import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { EulerityChannelCard } from "@/components/studio/marketing/eulerity-channel-card"
import { summarizeEulerityMarketing } from "@/lib/eulerity-marketing-summary"

it("renders the real Marketing channel card with known overall spend and unavailable channel costs", () => {
  const data = summarizeEulerityMarketing([{ spend_total: "164.50", impressions_total: 5450, clicks_total: 310,
    spend_social: null, clicks_social: 150, impressions_social: 2000 }])
  const html = renderToStaticMarkup(createElement(EulerityChannelCard, data))
  expect(html).toContain("$164.50")
  expect(html).toContain("Unavailable")
  expect(html).toContain("0/1 stored studio-days")
  expect(html).toContain("not verified actual channel spend")
  expect(html.split("</tbody>")[0]).not.toMatch(/>\$0(?:\.00)?</)
})

it("renders an explicit channel zero while partial costs remain unavailable", () => {
  const data = summarizeEulerityMarketing([{ spend_total: 10, impressions_total: 100, clicks_total: 10,
    spend_social: 0, clicks_social: 10, impressions_social: 100 }])
  const html = renderToStaticMarkup(createElement(EulerityChannelCard, data))
  expect(html).toContain("$0.00")
  expect(html).toContain("1/1 stored studio-days")
  expect(html).toContain("Unavailable")
})

it.each([[0.49, "$0.49"], [0, "$0.00"], [null, "Unavailable"]])("keeps total %s distinct from zero and unavailable", (spend, label) => {
  const data = summarizeEulerityMarketing([{ spend_total: spend, impressions_total: 100, clicks_total: 10,
    spend_social: spend, clicks_social: 10, impressions_social: 100 }])
  const html = renderToStaticMarkup(createElement(EulerityChannelCard, data))
  const total = html.split("<tfoot>")[1].split("</tfoot>")[0]
  expect(total).toContain(`>${label}<`)
  if (spend === 0.49) expect(total).not.toContain(">$0.00<")
})
