import type { PartyBookingPace } from "@/lib/services/party-booking-pace"

const value = (n: number | null) => n === null ? "Insufficient history" : String(n)
function delta(change: { count: number; percent: number | null } | null) {
  if (!change) return "Insufficient history"
  return `${change.count > 0 ? "+" : ""}${change.count} (${change.percent === null ? "percentage unavailable: prior zero" : `${change.percent.toFixed(1)}%`})`
}
export function PartyBookingPaceCard({ data }: { data: PartyBookingPace }) {
  return <section className="rounded-xl border bg-card p-5" aria-labelledby="party-pace-title">
    <h2 className="text-lg font-semibold" id="party-pace-title">Next 30 days already booked</h2>
    <p className="mt-1 text-sm text-muted-foreground">Confirmed parties across staff and online bookings, not parties completed or inquiries. Independent of the sales date filter above.</p>
    <p className="mt-2 text-xs text-muted-foreground">{data.cutoffPolicy} Calendar dates use each studio’s timezone. Prior year matches the calendar cutoff; both windows contain 30 days.</p>
    <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[760px] text-sm">
      <thead><tr className="border-b text-left"><th>Studio / cutoff and party window</th><th>Already booked</th><th>Prior year booked</th><th>Change</th></tr></thead>
      <tbody>{data.studios.map(s => <tr key={s.id} className="border-b align-top">
        <td className="py-3 pr-4"><strong>{s.name}</strong><div>{s.timezone ?? "Timezone unavailable"}</div>
          {s.window && <div>As of {s.window.cutoff}: {s.window.start} – {s.window.end}</div>}
          {s.previousWindow && <div>Prior cutoff {s.previousWindow.cutoff}: {s.previousWindow.start} – {s.previousWindow.end}</div>}
          <div className="text-xs text-muted-foreground">Capture: {s.current?.captured_at ?? "unavailable"}; prior: {s.previous?.captured_at ?? "unavailable"}</div></td>
        <td className="py-3">{value(s.count)}</td><td className="py-3">{value(s.previousCount)}</td><td className="py-3">{delta(s.delta)}</td>
      </tr>)}</tbody><tfoot><tr><th className="py-3 text-left">Combined ({data.combined.studiosCovered}/{data.combined.studiosRequested} current studio snapshots)</th><td>{value(data.combined.count)}</td><td>{value(data.combined.previousCount)}</td><td>{delta(data.combined.delta)}</td></tr></tfoot>
    </table></div>
    <p className="mt-3 text-xs text-muted-foreground">Missing or incomplete snapshots are not zero. Earlier stages are never joined to today’s event dates. Cancellations and reschedules after a capture do not rewrite that capture. Historical snapshots cannot be reconstructed from current bookings.</p>
  </section>
}
