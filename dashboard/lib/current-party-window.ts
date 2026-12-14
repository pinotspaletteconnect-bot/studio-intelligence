import { offsetDate } from "@/lib/date-range"
type Studio={id:number;studio_name:string;timezone:string|null}
type Booking={studio_id:number;source_class_id?:string|null;event_date?:string|null;stage:string}
type Coverage={studio_id:number;completed_at?:string|null}
export function currentPartyWindow(studios:Studio[],bookings:Booking[],coverage:Coverage[],now=new Date(),expectedIds=studios.map(s=>s.id)){
 const rows=expectedIds.map(id=>studios.find(s=>s.id===id)??{id,studio_name:`Studio ${id} (metadata unavailable)`,timezone:null}).map(s=>{
  let p:Record<string,string>|null=null
  try{if(s.timezone)p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:s.timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(p=>[p.type,p.value]))}catch{ /* Invalid configuration withholds this studio only. */ }
  const cutoff=p?`${p.year}-${p.month}-${p.day}`:null,start=cutoff?offsetDate(cutoff,1):null,end=cutoff?offsetDate(cutoff,30):null
  const imports=coverage.filter(c=>c.studio_id===s.id),refresh=imports.length===1?imports[0].completed_at??null:null
  const covered=!!refresh&&Number.isFinite(Date.parse(refresh))&&Date.parse(refresh)<=now.valueOf()
  const stale=covered?now.valueOf()-Date.parse(refresh!)>36*3600000:true
  const own=bookings.filter(b=>b.studio_id===s.id&&b.stage==='booked'),classes=new Map<string,string>()
  let unresolved=0,conflict=false
  for(const b of own){if(!b.event_date||!/^\d{4}-\d{2}-\d{2}$/.test(b.event_date)||!Number.isFinite(Date.parse(b.event_date))||new Date(b.event_date).toISOString().slice(0,10)!==b.event_date){unresolved++;continue}
   if(!b.source_class_id||!/^[1-9][0-9]*$/.test(b.source_class_id)){unresolved++;continue}
   if(classes.has(b.source_class_id)&&classes.get(b.source_class_id)!==b.event_date)conflict=true
   classes.set(b.source_class_id,b.event_date)
  }
  const count=covered&&!stale&&start&&end&&!conflict?[...classes.values()].filter(d=>d>=start&&d<=end).length:null
  return {id:s.id,name:s.studio_name,timezone:s.timezone,cutoff,start,end,count,unresolved,conflict,refresh,
   stale,status:'reported_only' as const}
 })
 return {studios:rows,combined:rows.length&&rows.every(r=>r.count!==null)?rows.reduce((n,r)=>n+r.count!,0):null,
  covered:rows.filter(r=>r.count!==null).length,requested:rows.length,priorYear:null}
}
export type CurrentPartyWindow=ReturnType<typeof currentPartyWindow>
