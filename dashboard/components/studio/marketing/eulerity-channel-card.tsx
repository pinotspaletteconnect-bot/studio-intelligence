import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { summarizeEulerityMarketing } from "@/lib/eulerity-marketing-summary"
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 })
const decimalCurrency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 })
export function EulerityChannelCard({ channels, totals }: ReturnType<typeof summarizeEulerityMarketing>) {
  return (
<Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>Eulerity channel performance</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Eulerity-reported total spend and available channel delivery.
              Missing channel costs remain unavailable.
            </p>
          </div>
          <Link
            href="/marketing/eulerity"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            View Eulerity
            <ArrowRight className="size-4" />
          </Link>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-muted-foreground">
                  <th className="px-3 py-2 font-medium">Channel</th>
                  <th className="px-3 py-2 text-right font-medium">Spend</th>
                  <th className="px-3 py-2 text-right font-medium">
                    Spend share
                  </th>
                  <th className="px-3 py-2 text-right font-medium">
                    Impressions
                  </th>
                  <th className="px-3 py-2 text-right font-medium">Clicks</th>
                  <th className="px-3 py-2 text-right font-medium">CTR</th>
                  <th className="px-3 py-2 text-right font-medium">CPC</th>
                  <th className="px-3 py-2 text-right font-medium" title="Cost per 1,000 impressions">CPM</th>
                </tr>
              </thead>
              <tbody>
                {channels.map((channel) => (
                  <tr key={channel.key} className="border-b last:border-0">
                    <td className="px-3 py-3 font-medium">{channel.name}<span className="block text-xs font-normal text-muted-foreground">Cost coverage: {channel.costRows}/{channel.rows} stored studio-days</span></td>
                    <td className="px-3 py-3 text-right font-medium tabular-nums">
                      {channel.spend === null ? "Unavailable" : currency.format(channel.spend)}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      {channel.spendShare === null ? "-" : `${channel.spendShare.toFixed(1)}%`}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      {channel.impressions.toLocaleString()}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      {channel.clicks.toLocaleString()}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      {channel.ctr.toFixed(2)}%
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      {channel.cpc === null ? "-" : decimalCurrency.format(channel.cpc)}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      {channel.cpm === null ? "—" : decimalCurrency.format(channel.cpm)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 bg-muted/40 font-semibold">
                  <td className="px-3 py-3">Eulerity total</td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {totals.spend === null ? "Unavailable" : currency.format(totals.spend)}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    -
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {totals.impressions.toLocaleString()}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {totals.clicks.toLocaleString()}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {totals.ctr.toFixed(2)}%
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {totals.cpc === null ? "-" : decimalCurrency.format(totals.cpc)}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {totals.cpm === null ? "—" : decimalCurrency.format(totals.cpm)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Total spend comes from the Eulerity daily source totals, independently of channel costs.
            Stored channel costs may include legacy allocations; they are not verified actual channel spend.
            Partial channel costs and their CPC, CPM, and share are unavailable. A dash also marks an undefined denominator.
            Coverage describes stored rows, not proof that every selected date was imported.
          </p>
        </CardContent>
      </Card>
  )
}
