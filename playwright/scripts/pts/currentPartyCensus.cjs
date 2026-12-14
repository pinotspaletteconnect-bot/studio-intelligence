'use strict';
const {PtsHttpSession}=require('../../services/ptsHttpSession.cjs');
const {attributes,parseOptions,parseModal,parseSubmissionAudit}=require('./privateParties.cjs');
const {createHash}=require('node:crypto');
const text=s=>String(s??'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const canonical=rows=>JSON.stringify([...rows].sort((a,b)=>String(a.id??a.source_record_id).localeCompare(String(b.id??b.source_record_id))));
const offset=(date,n)=>new Date(Date.parse(date+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
const validDate=date=>typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&new Date(date).toISOString().slice(0,10)===date;
function calendarRows(data){
 if(!Array.isArray(data)||data.length>10000)throw Error('Expected complete unpaged calendar array');
 const seen=new Set();return data.map(e=>{
  if(!Number.isSafeInteger(e.id)||e.id<=0||seen.has(e.id)||e.url!=='/Class/Edit/'+e.id||typeof e.eventhtml!=='string'||!validDate(e.start?.slice(0,10)))throw Error('Invalid calendar identity/date');
  seen.add(e.id);
  const ids=[...e.eventhtml.matchAll(/href\s*=\s*["']\/Lead\/Edit\/(\d+)["']/gi)].map(m=>m[1]);
  const privateParty=/class\s*=\s*["'][^"']*\bcalevent-privateparty\b/.test(e.eventhtml);
  if(privateParty&&new Set(ids).size!==1)throw Error('Private class missing or ambiguous lead link');
  return {id:e.id,event_date:e.start.slice(0,10),start:e.start,end:e.end,privateParty,lead_id:ids[0]??null};
 });
}
function managementRows(html,target){
 const options=parseOptions(html,'LocationSelect');
 if(!options.some(o=>o.value===String(target.pts_location_id)&&o.label===target.location_name))throw Error('Source account/location mismatch');
 const selector=[...html.matchAll(/<select\b[^>]*>[\s\S]*?<\/select>/gi)].find(m=>attributes(m[0]).name==='LocationSelect')?.[0]??'';
 const selected=[...selector.matchAll(/<option\b([^>]*)>/gi)].filter(m=>/\bselected\b/i.test(m[1])).map(m=>attributes(m[1]).value);
 if(!selected.includes(String(target.pts_location_id)))throw Error('Source view has not settled to target');
 const headings=[...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)];
 const at=headings.findIndex(h=>text(h[1])==='Manage Party');
 if(at<0)throw Error('Manage Party control missing');
 const segment=html.slice(headings[at].index+headings[at][0].length,headings[at+1]?.index??html.length);
 if(/changePage|records per page|pagination/i.test(segment))throw Error('Unsupported paginated Manage Party control');
 const ids=[...segment.matchAll(/<a\b([^>]*)>/gi)].map(m=>attributes(m[1]).leadid).filter(Boolean);
 if(ids.length>=500||ids.some(id=>!/^[1-9][0-9]*$/.test(id))||new Set(ids).size!==ids.length)throw Error('Ambiguous or capped Manage Party census');
 return ids.sort();
}
function reconcileCalendar(full,left,right){
 const union=new Map();for(const r of [...left,...right]){if(union.has(r.id)&&JSON.stringify(union.get(r.id))!==JSON.stringify(r))throw Error('Calendar partition identity changed');union.set(r.id,r);}
 if(canonical(full)!==canonical([...union.values()]))throw Error('Calendar partition/control mismatch');
}
function normalizeCurrent({target,cutoff,calendar,managed,details}){
 const first=offset(cutoff,1),last=offset(cutoff,30),inWindow=d=>d>=first&&d<=last;
 const rows=[],confirmed=new Map(),expected=new Map();
 for(const id of managed){const d=details.get(id);if(!d||d.source_stage!=='Manage Party'||d.source_disposition!=='Active'||!d.source_class_id||!validDate(d.event_date))throw Error('Manage Party control is incomplete or conflicting');if(inWindow(d.event_date)){const key=String(d.source_class_id),prior=expected.get(key);if(prior&&prior.date!==d.event_date)throw Error('Conflicting dates for one confirmed class');expected.set(key,{date:d.event_date,leads:[...(prior?.leads??[]),id]});}}
 for(const c of calendar.filter(c=>c.privateParty&&inWindow(c.event_date))){
  const d=details.get(c.lead_id);if(!d)throw Error('Private class detail missing');
  let state;
  if(d.source_disposition==='Active'&&d.source_stage==='Manage Party')state='confirmed';
  else if(['Inquiry','Date Requested'].includes(d.source_stage))state='inquiry';
  else if(d.source_stage==='Date Approved')state='hold';
  else if(/^(?:Cancelled|Canceled)$/i.test(d.source_disposition))state='cancelled';
  else throw Error('Unclassified private-party eligibility');
  if(state==='confirmed'){
   if(String(d.source_class_id)!==String(c.id)||d.event_date!==c.event_date||!expected.get(String(c.id))?.leads.includes(c.lead_id))throw Error('Confirmed class/lead/date mismatch');
   if(confirmed.has(String(c.id)))throw Error('Duplicate confirmed class');confirmed.set(String(c.id),c.lead_id);
  }
  rows.push({source_record_id:c.lead_id,source_class_id:String(c.id),event_date:c.event_date,state,origin:d.onlineAuditPresent?'online_verified':'unattributed'});
 }
 if(expected.size!==confirmed.size||[...expected].some(([id,value])=>!value.leads.includes(confirmed.get(id))))throw Error('Confirmed Manage Party/calendar set mismatch');
 return rows.sort((a,b)=>a.source_record_id.localeCompare(b.source_record_id));
}
/** Current-only source collection. No route, schedule, warehouse client or writer. */
async function collectCurrentPartyCensus({credentials,target,allowedTargets,sessionFactory=c=>new PtsHttpSession(c),now=()=>new Date()}){
 if(!Array.isArray(allowedTargets)||allowedTargets.length!==4||new Set(allowedTargets.map(t=>t.studio_id)).size!==4||allowedTargets.some(t=>t.account_id!==1||t.organization_id!==1)||
  !allowedTargets.some(t=>['studio_id','account_id','organization_id','pts_location_id','location_name','timezone'].every(k=>t[k]===target[k]))||!target.location_name||!target.timezone||!target.pts_location_id)throw Error('Verified four-studio account1 scope required');
 const start=now(),p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:target.timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(start).map(p=>[p.type,p.value]));
 const cutoff=`${p.year}-${p.month}-${p.day}`,session=sessionFactory(credentials);await session.login();
 const initial=await(await session.request('/Lead/Management')).text();
 const locationSelect=[...initial.matchAll(/<select\b[^>]*>[\s\S]*?<\/select>/gi)].find(m=>attributes(m[0]).name==='LocationSelect')?.[0];
 const prior=[...(locationSelect??'').matchAll(/<option\b([^>]*)>/gi)].find(m=>/\bselected\b/i.test(m[1]));
 const previous=prior&&attributes(prior[1]).value;if(!previous)throw Error('Original source scope unavailable');
 const select=location=>session.request('/Lead/ManageLocation',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({locationSelected:String(location)})});
 const readCalendar=async(from,to)=>calendarRows(await(await session.request('/Class/GetCalendarData?'+new URLSearchParams({locationId:String(target.pts_location_id),calendar:'',start:String(Date.parse(from+'T00:00:00Z')/1000),end:String(Date.parse(to+'T00:00:00Z')/1000)}))).json());
 const passes=[];
 try{
  if(previous!==String(target.pts_location_id))await select(target.pts_location_id);
  for(let pass=0;pass<2;pass++){
   const managed=managementRows(await(await session.request('/Lead/Management')).text(),target);
   const full=await readCalendar(cutoff,offset(cutoff,32));
   reconcileCalendar(full,await readCalendar(cutoff,offset(cutoff,16)),await readCalendar(offset(cutoff,16),offset(cutoff,32)));
   const ids=[...new Set([...managed,...full.filter(c=>c.privateParty&&c.event_date>=offset(cutoff,1)&&c.event_date<=offset(cutoff,30)).map(c=>c.lead_id)])].sort();
   const details=new Map();for(const id of ids){const html=await(await session.request('/Lead/ManagementModal?leadId='+id)).text();
    const identity=[...html.matchAll(/<input\b[^>]*>/gi)].map(m=>attributes(m[0])).find(a=>a.id==='lead-identity');
    if(!identity||identity.value!==id)throw Error('Source detail identity mismatch');
    details.set(id,{...parseModal(html,Number(id),target.location_name),onlineAuditPresent:parseSubmissionAudit(html).directBookingDates.length>0});
   }
   passes.push({calendar:full,managed,rows:normalizeCurrent({target,cutoff,calendar:full,managed,details})});
  }
  if(canonical(passes[0].calendar)!==canonical(passes[1].calendar)||JSON.stringify(passes[0].managed)!==JSON.stringify(passes[1].managed)||canonical(passes[0].rows)!==canonical(passes[1].rows))throw Error('Current source census changed between reads');
  const completed=now();if(completed<start||completed-start>15*60*1000||new Intl.DateTimeFormat('en-CA',{timeZone:target.timezone,year:'numeric',month:'2-digit',day:'2-digit'}).format(completed)!==new Intl.DateTimeFormat('en-CA',{timeZone:target.timezone,year:'numeric',month:'2-digit',day:'2-digit'}).format(start))throw Error('Current census exceeded capture interval or crossed local midnight');
  return {protocol:'pts-confirmed-census-v1',studio_id:target.studio_id,account_id:target.account_id,location_id:String(target.pts_location_id),timezone:target.timezone,
   captured_at:start.toISOString(),completed_at:completed.toISOString(),coverage:'complete',staff_coverage:true,online_coverage:true,
   cancellation_state_verified:true,event_dates_verified:true,stable_census_verified:true,pagination_complete:true,source_count:passes[1].rows.length,rows:passes[1].rows,
   controls:{calendar_rows:passes[1].calendar.length,manage_rows:passes[1].managed.length,passes:2,partition_union_verified:true,origin_policy:'No creator filter; unknown origin remains unattributed'},
   evidence_digest:createHash('sha256').update(canonical(passes[1].rows)).digest('hex')};
 }finally{if(previous!==String(target.pts_location_id))await select(previous);}
}
module.exports={calendarRows,managementRows,reconcileCalendar,normalizeCurrent,collectCurrentPartyCensus};
