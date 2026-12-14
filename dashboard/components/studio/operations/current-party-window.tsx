import type {CurrentPartyWindow} from '@/lib/current-party-window'
export function CurrentPartyWindowCard({data}:{data:CurrentPartyWindow}){
 return <section className="rounded-xl border bg-card p-5" aria-labelledby="current-party-window">
  <h2 id="current-party-window" className="text-lg font-semibold">Next 30 days — current reported bookings</h2>
  <p className="text-sm text-muted-foreground">Identified confirmed parties in the latest stored pipeline, including Mobile Party bookings. Not completed parties or a live source census. Independent of the sales date filter.</p>
  <div className="overflow-x-auto"><table className="mt-4 w-full min-w-[640px] text-sm"><thead><tr className="text-left"><th>Studio / local window</th><th>Identified bookings</th><th>Refresh / limitations</th><th>Last year</th></tr></thead><tbody>
   {data.studios.map(s=><tr className="border-t align-top" key={s.id}><td className="py-3">{s.name}<div>{s.timezone??'Timezone unavailable'}</div><div>Cutoff {s.cutoff??'unavailable'}: {s.start??'?'} – {s.end??'?'}</div></td><td>{s.count===null?'Unavailable':`${s.count} identified`}</td><td>Last complete stored import: {s.refresh??'unavailable'}{s.stale&&<div>Stale or unavailable refresh</div>}<div>{s.unresolved} undated or unidentified booked rows</div>{s.conflict&&<div>Conflicting class dates; count withheld</div>}</td><td>Not available</td></tr>)}
  </tbody><tfoot><tr className="border-t"><th className="py-3 text-left">Combined ({data.covered}/{data.requested} reporting scopes)</th><td>{data.combined===null?'Unavailable':`${data.combined} identified`}</td><td>Stored coverage does not certify source completeness.</td><td>Not available</td></tr></tfoot></table></div>
  <p className="mt-3 text-xs text-muted-foreground">Zero means no identified dated bookings in that refreshed stored pipeline, not a verified source zero. Missing coverage is unavailable. Unknown rows and later changes can affect these counts. Staff and online references deduplicate only by explicit class ID. Historical booking pace requires snapshots and is not inferred from today’s event dates.</p>
 </section>
}
