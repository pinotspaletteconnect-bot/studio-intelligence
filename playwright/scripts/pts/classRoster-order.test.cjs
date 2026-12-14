'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {sameSeatingSnapshot,collectClassRoster}=require('./classRoster.cjs');
const headers=['Order Id','Perks','Guest','Guest Email','Purchaser','Purchaser Email','Purchaser Phone','Checked In','Comments'];
const named=['101','C','Synthetic Guest','guest@example.invalid','Synthetic Buyer','buyer@example.invalid','555-0100','No','Together'];
const blank=['101','','','','Synthetic Buyer','buyer@example.invalid','555-0100','No','Together'];
const snap=rows=>({headers:[...headers],rows:structuredClone(rows),hasPaging:false});

test('reordered identical seats pass without changing source order or losing unnamed duplicate seats',()=>{
 const before=snap([named,blank,blank]),after=snap([blank,named,blank]),saved=structuredClone(before);
 assert(sameSeatingSnapshot(before,after));assert.deepEqual(before,saved);
 assert(sameSeatingSnapshot(snap([]),snap([])));
});
test('actual changes in any of the nine source fields still fail confirmation',()=>{
 for(let column=0;column<9;column++){
  const before=snap([named,blank]),after=snap([blank,named]);
  after.rows[1][column]=column===0?'102':after.rows[1][column]+' changed';
  assert.equal(sameSeatingSnapshot(before,after),false,'changed column '+column);
 }
});
test('added, removed and replaced duplicate seats cannot pass a multiset comparison',()=>{
 const before=snap([named,blank,blank]);
 for(const rows of [[named,blank],[named,blank,blank,blank],[named,named,blank]])assert.equal(sameSeatingSnapshot(before,snap(rows)),false);
});
test('changed headers, pagination and incomplete or malformed reads fail closed',()=>{
 const good=snap([named]);
 for(const change of [{hasPaging:true},{headers:headers.toReversed()},{headers:headers.slice(1)},{rows:[named.slice(1)]},{rows:[named.map((v,i)=>i===2?null:v)]},{rows:[named.map((v,i)=>i===0?'../other':v)]},{}]){
  const bad=Object.keys(change).length?{...good,...change}:undefined;
  assert.equal(sameSeatingSnapshot(good,bad),false);
  assert.equal(sameSeatingSnapshot(bad,good),false);
 }
});

function fixture(confirmation){
 const original=snap([named,blank,blank]),classSource={title:'Synthetic class',locationLabel:'Synthetic studio',roomId:'21',classTypeId:'100',classTypeLabel:'Regular',reservedCount:3};
 let seatingRead=0;
 const page={goto:async()=>{},waitForFunction:async()=>{},evaluate:async()=>structuredClone(classSource),locator:selector=>({
  waitFor:async()=>{},first:()=>({waitFor:async()=>{}}),
  evaluateAll:async()=>[{gridId:'gridReserverations-101',commentsId:'Comments-101'}],
  evaluate:async()=>selector==='#gridSeatingChart'?structuredClone(seatingRead++?confirmation:original):{
   comments:'Together',hasPaging:false,headers:['Id','Email','FirstName','LastName','StatusId','CheckInStatusId'],
   rows:[{reservationId:'1',cells:['1','guest@example.invalid','Synthetic','Guest','Reserved','No']},{reservationId:'2',cells:['2','','','','Reserved','No']},{reservationId:'3',cells:['3','','','','Reserved','No']}]
  }
 })};
 return{page,target:{classId:'123',studioCode:'STM',sourceLocationLabel:'Synthetic studio',sourceRoomId:'21',allowedClassTypeIds:['100']},original};
}
test('the complete collector returns the original roster and reservation identities after a reordered confirmation',async()=>{
 const f=fixture(snap([blank,named,blank])),source=await collectClassRoster(f);
 assert.equal(source.complete,true);assert.equal(source.expectedRowCount,3);
 assert.deepEqual(source.rows,f.original.rows);assert.deepEqual(source.reservations.map(r=>r.reservationId),['1','2','3']);
});
test('the complete collector still refuses a genuine guest change at the confirmation stage',async()=>{
 const changed=snap([blank,named,blank]);changed.rows[1][2]='Different synthetic guest';
 await assert.rejects(collectClassRoster(fixture(changed)),error=>error.sourceStage==='seating-after');
});
