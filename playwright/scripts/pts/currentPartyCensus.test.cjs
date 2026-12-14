const {test}=require('node:test');const assert=require('node:assert/strict');
const {calendarRows,managementRows,reconcileCalendar,normalizeCurrent,collectCurrentPartyCensus}=require('./currentPartyCensus.cjs');
const {preparePaceCapture}=require('../../../n8n/code/party-booking-pace.cjs');
const targets=[1,2,3,4].map(studio_id=>({studio_id,account_id:1,organization_id:1,pts_location_id:String(studio_id),location_name:'Studio '+studio_id,timezone:studio_id===3?'America/Phoenix':'America/New_York'}));
const target=targets[0],cutoff='2026-12-14';
const event=(id=100,lead='10',day='2026-12-15')=>({id,url:'/Class/Edit/'+id,start:day+'T18:00:00',end:day+'T20:00:00',eventhtml:`<img class="calevent-privateparty"><a href='/Lead/Edit/${lead}'>Manage Party</a>`});
const management=(selected='1',ids=['10'])=>`<select name="LocationSelect">${targets.map(t=>`<option value="${t.pts_location_id}" ${selected===t.pts_location_id?'selected':''}>${t.location_name}</option>`).join('')}</select><h2>Inquiry</h2><a leadid="88">discard</a><h2>Manage Party <i class="fa"></i></h2>${ids.map(id=>`<a leadid="${id}" title="dummy [1 days until party]">discarded guest</a>`).join('')}<h2>Close Party</h2><a leadid="99">discard</a>`;
const modal=(id='10',classId='100',stage='Manage Party',disposition='Active',day='12/15/2026')=>`<table><tr><td>Location</td><td>Studio 1</td><td>Stage</td><td>${stage}</td></tr></table><input id="lead-identity" value="${id}"><input name="ClassId" value="${classId}"><input name="ClassDate" value="${day}"><select name="LeadDispositionId"><option selected>${disposition}</option></select><p>discarded private contact data</p>`;
function fakeSession({change=false,omit=false,mismatch=false,empty=false,fail=false}={}){
 const calls=[];let selected='4',calendarReads=0;
 return {calls,login:async()=>{},request:async(path,opt)=>{
  calls.push({path,method:opt?.method??'GET'});
  if(path==='/Lead/ManageLocation'){selected=String(opt.body.get('locationSelected'));return {text:async()=>''};}
  if(path==='/Lead/Management')return {text:async()=>management(selected,empty?[]:['10'])};
  if(path.startsWith('/Lead/ManagementModal?')){if(fail)throw Error('source failed');return {text:async()=>modal(mismatch?'11':'10')};}
  if(path.startsWith('/Class/GetCalendarData?')){
   calendarReads++;const q=new URL(path,'https://dummy.invalid').searchParams;
   let rows=empty?[]:[event()];
   rows=rows.filter(e=>Date.parse(e.start+'Z')/1000>=Number(q.get('start'))&&Date.parse(e.start+'Z')/1000<Number(q.get('end')));
   if(omit&&calendarReads===1)rows=[];
   if(change&&calendarReads>=4)rows=[event(101,'10')];
   return {json:async()=>rows};
  }
  throw Error('unexpected source path');
 }};
}
test('Manage section excludes inquiry/completed sections, verifies location and detects cap/paging',()=>{assert.deepEqual(managementRows(management(),target),['10']);assert.throws(()=>managementRows(management('2'),target));assert.throws(()=>managementRows(management().replace('<h2>Close','pagination <h2>Close'),target));assert.throws(()=>managementRows(management('1',['10','10']),target));});
test('unrelated selected option cannot satisfy location identity',()=>assert.throws(()=>managementRows(management('2')+'<select name="Other"><option value="1" selected>Other</option></select>',target)));
test('calendar source needs explicit marker and unique matching class URL/lead identity',()=>{assert.equal(calendarRows([event()])[0].privateParty,true);assert.throws(()=>calendarRows([event(),event()]));assert.throws(()=>calendarRows([{...event(),url:'/Class/Edit/999'}]));assert.throws(()=>calendarRows([{...event(),eventhtml:'<img class="calevent-privateparty">'}]));});
test('partitions cannot hide a truncated full response or changed class',()=>{const a=calendarRows([event()]);reconcileCalendar(a,a,[]);assert.throws(()=>reconcileCalendar([],a,[]));assert.throws(()=>reconcileCalendar(a,a,[{...a[0],event_date:'2026-12-16'}]));});
test('current classification excludes explicit inquiries/holds/cancellation and retains zero-valued real confirmations',()=>{
 const calendar=calendarRows([event(100,'10'),event(101,'11'),event(102,'12'),event(103,'13')]);
 const details=new Map([['10',{source_stage:'Manage Party',source_disposition:'Active',source_class_id:'100',event_date:'2026-12-15'}],['11',{source_stage:'Inquiry',source_disposition:'Active'}],['12',{source_stage:'Date Approved',source_disposition:'Active'}],['13',{source_stage:'Dispositioned',source_disposition:'Cancelled'}]]);
 const r=normalizeCurrent({target,cutoff,calendar,managed:['10'],details});assert.deepEqual(r.map(r=>r.state),['confirmed','inquiry','hold','cancelled']);assert.ok(r.every(r=>r.origin==='unattributed'));
 details.get('10').event_date='2026-12-16';assert.throws(()=>normalizeCurrent({target,cutoff,calendar,managed:['10'],details}));
});
test('unknown disposition, missing current class and inconsistent controls never become zero',()=>{const details=new Map([['10',{source_stage:'Manage Party',source_disposition:'Inactive',source_class_id:'100',event_date:'2026-12-15'}]]);assert.throws(()=>normalizeCurrent({target,cutoff,calendar:calendarRows([event()]),managed:['10'],details}));details.get('10').source_disposition='Active';assert.throws(()=>normalizeCurrent({target,cutoff,calendar:[],managed:['10'],details}));});
test('explicit matching staff/online lead aliases count a real class once; conflicting dates hold',()=>{const d={source_stage:'Manage Party',source_disposition:'Active',source_class_id:'100',event_date:'2026-12-15'};const details=new Map([['10',{...d}],['11',{...d,onlineAuditPresent:true}]]);assert.equal(normalizeCurrent({target,cutoff,calendar:calendarRows([event()]),managed:['10','11'],details}).length,1);details.get('11').event_date='2026-12-16';assert.throws(()=>normalizeCurrent({target,cutoff,calendar:calendarRows([event()]),managed:['10','11'],details}));});
test('real producer entry point performs two full/partition/control reads and integrates with adapter, without writer or PII',async()=>{
 const session=fakeSession();const result=await collectCurrentPartyCensus({credentials:{dummy:true},target,allowedTargets:targets,sessionFactory:()=>session,now:()=>new Date('2026-12-14T15:00:00Z')});
 const payload=preparePaceCapture(result,target,new Date('2026-12-14T15:01:00Z'));
 assert.equal(payload.p_parties.length,1);assert.equal(result.controls.passes,2);assert.equal(session.calls.filter(c=>c.path.startsWith('/Class/GetCalendarData')).length,6);
 assert.equal(session.calls.filter(c=>c.method==='POST').length,2);assert.equal(session.calls.at(-1).path,'/Lead/ManageLocation');
 assert.ok(!JSON.stringify(result).includes('discarded'));assert.ok(!JSON.stringify(result).includes('dummy:true'));
});
test('producer handles a complete, stable current empty census as explicit zero',async()=>{const session=fakeSession({empty:true});const r=await collectCurrentPartyCensus({target,allowedTargets:targets,sessionFactory:()=>session,now:()=>new Date('2026-12-14T15:00:00Z')});assert.equal(r.source_count,0);assert.equal(preparePaceCapture(r,target,new Date('2026-12-14T15:01:00Z')).p_parties.length,0);});
test('source drift, partition omissions and wrong details block and restore original source view',async()=>{for(const options of [{change:true},{omit:true},{mismatch:true},{fail:true}]){const session=fakeSession(options);await assert.rejects(collectCurrentPartyCensus({target,allowedTargets:targets,sessionFactory:()=>session,now:()=>new Date('2026-12-14T15:00:00Z')}));assert.equal(session.calls.at(-1).path,'/Lead/ManageLocation');}});
test('other account and incomplete authorized target set reject before login',async()=>{let used=false;await assert.rejects(collectCurrentPartyCensus({target:{...target,account_id:2},allowedTargets:targets,sessionFactory:()=>{used=true;}}));await assert.rejects(collectCurrentPartyCensus({target,allowedTargets:targets.slice(0,3),sessionFactory:()=>{used=true;}}));assert.equal(used,false);});
test('minimized four-studio live comparison shape excludes all six unconfirmed private classes',()=>{
 const confirmedCounts=[5,3,11,4],excluded=[[],['Inquiry','Date Requested'],['Date Requested','Date Requested'],['Date Requested','Date Approved']];
 const observed=[];for(let s=0;s<4;s++){const data=[],managed=[],details=new Map();for(let i=0;i<confirmedCounts[s]+excluded[s].length;i++){const id=1000+s*100+i,lead=String(10000+s*100+i),stage=i<confirmedCounts[s]?'Manage Party':excluded[s][i-confirmedCounts[s]];data.push(event(id,lead));if(stage==='Manage Party')managed.push(lead);details.set(lead,{source_stage:stage,source_disposition:'Active',source_class_id:String(id),event_date:'2026-12-15'});}const rows=normalizeCurrent({target:targets[s],cutoff,calendar:calendarRows(data),managed,details});observed.push(rows.filter(r=>r.state==='confirmed').length);}
 assert.deepEqual(observed,confirmedCounts);assert.equal(observed.reduce((a,b)=>a+b),23);
});
