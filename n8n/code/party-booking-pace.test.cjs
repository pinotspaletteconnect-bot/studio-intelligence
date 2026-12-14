const {test}=require('node:test'); const assert=require('node:assert/strict');
const {preparePaceCapture}=require('./party-booking-pace.cjs');
const target={studio_id:1,account_id:1,pts_location_id:'19',timezone:'America/New_York'};
const input=()=>({protocol:'pts-confirmed-census-v1',studio_id:1,account_id:1,location_id:'19',timezone:target.timezone,
  coverage:'complete',staff_coverage:true,online_coverage:true,cancellation_state_verified:true,event_dates_verified:true,stable_census_verified:true,
  source_count:4,pagination_complete:true,captured_at:'2026-12-14T10:00:00Z',completed_at:'2026-12-14T10:01:00Z',
  rows:[{source_record_id:'staff1',source_class_id:'100',event_date:'2026-12-15',state:'confirmed'},
    {source_record_id:'online1',source_class_id:'100',event_date:'2026-12-15',state:'confirmed'},
    {source_record_id:'staff2',source_class_id:'101',event_date:'2027-01-13',state:'confirmed'},
    {source_record_id:'lead3',state:'hold'}]});
const run=i=>preparePaceCapture(i,target,new Date('2026-12-14T10:02:00Z'));
test('exact window deduplicates explicit staff/online class IDs and excludes holds',()=>assert.equal(run(input()).p_parties.length,2));
test('explicit complete empty census is a true zero',()=>assert.deepEqual(run({...input(),source_count:0,rows:[]}).p_parties,[]));
test('legacy collector rows cannot become a complete snapshot',()=>assert.throws(()=>run({rows:[]})));
test('partial pages and incomplete channel census hold',()=>{for(const field of ['pagination_complete','online_coverage','staff_coverage','event_dates_verified','cancellation_state_verified','stable_census_verified'])assert.throws(()=>run({...input(),[field]:false}));});
test('other account/location and missing mapped identity reject',()=>{for(const field of ['account_id','studio_id','location_id','timezone'])assert.throws(()=>run({...input(),[field]:'other'}));});
test('conflicting reschedule blocks entire census',()=>{const i=input();i.rows[1].event_date='2026-12-16';assert.throws(()=>run(i));});
test('confirmed and cancelled references to the same party block in either order',()=>{const i=input();i.rows[1].state='cancelled';assert.throws(()=>run(i));i.rows.reverse();assert.throws(()=>run(i));});
test('late and future captures cannot be backdated',()=>{assert.throws(()=>run({...input(),captured_at:'2025-12-14T10:00:00Z'}));assert.throws(()=>run({...input(),completed_at:'2026-12-15T10:00:00Z'}));});
test('unknown state, missing date and duplicate record IDs block',()=>{for(const change of [{state:'unknown'},{event_date:null},{source_record_id:'staff1'}]){const i=input();Object.assign(i.rows[1],change);assert.throws(()=>run(i));}});
test('cancelled parties do not count and later captures preserve prior immutable payload',()=>{const original=run(input());const i=input();i.rows[0].state=i.rows[1].state='cancelled';assert.equal(run(i).p_parties.length,1);assert.equal(original.p_parties.length,2);});
test('reordering does not alter content digest and no PII is returned',()=>{const i=input();i.rows.reverse();i.rows[0].email='discard@example.invalid';assert.equal(run(i).p_source_digest,run(input()).p_source_digest);assert.ok(!JSON.stringify(run(i)).includes('email'));});
