import {it,expect,vi} from 'vitest'
import {GET} from '@/app/api/operations/private-parties/route'
import {NextRequest} from 'next/server'
import {getUserAccessContext} from '@/lib/auth/session'
import {warehouse} from './warehouse'
const state=vi.hoisted(()=>({client:null as unknown}))
vi.mock('@/lib/supabase/server',()=>({get supabase(){return state.client}}))
vi.mock('@/lib/auth/session',()=>({getUserAccessContext:vi.fn()}))
import {currentPartyWindow} from '@/lib/current-party-window'
import {CurrentPartyWindowCard} from '@/components/studio/operations/current-party-window'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
const studios=[1,2,3,4].map(id=>({id,studio_name:String(id),timezone:id===3?'America/Phoenix':'America/New_York'}))
const now=new Date('2026-12-14T22:00:00Z'),coverage=studios.map(s=>({studio_id:s.id,completed_at:'2026-12-14T10:15:00Z'}))
it('invalid timezone isolates one studio and suppresses the combined count',()=>{const d=currentPartyWindow(studios.map(s=>s.id===3?{...s,timezone:'Broken/Timezone'}:s),[],coverage,now);expect(d.studios[0].count).toBe(0);expect(d.studios[2].count).toBeNull();expect(d.combined).toBeNull()})
it('stale studio and combined counts are unavailable while last import stays visible',()=>{const c=coverage.map(s=>s.studio_id===2?{...s,completed_at:'2026-12-10T10:00:00Z'}:s);const d=currentPartyWindow(studios,[],c,now);expect(d.studios[1].count).toBeNull();expect(d.combined).toBeNull();const html=renderToStaticMarkup(createElement(CurrentPartyWindowCard,{data:d}));expect(html).toContain('2026-12-10T10:00:00Z');expect(html).toContain('booking status and event dates as they were known then were not stored')})
it('serves the real authorized page API and excludes another tenant',async()=>{
 vi.useFakeTimers();vi.setSystemTime(now)
 try{state.client=warehouse({studios,pts_private_party_history_coverage:coverage,pts_private_party_leads_reporting:[{studio_id:1,source_lead_id:10,source_class_id:'100',stage:'booked',event_date:'2026-12-15'},{studio_id:5,source_lead_id:11,source_class_id:'200',stage:'booked',event_date:'2026-12-15'}]}).client
 vi.mocked(getUserAccessContext).mockResolvedValue({organizationId:1,role:'owner',allowedStudioIds:[1,2,3,4],onboardingComplete:true,legalAccepted:true} as Awaited<ReturnType<typeof getUserAccessContext>>)
 const r=await GET(new NextRequest('https://sasha.invalid/api/operations/private-parties?studioId=all&startDate=2026-12-01&endDate=2026-12-14'));expect(r.status).toBe(200);const d=await r.json();expect(d.currentWindow.combined).toBe(1);expect(d.currentWindow.priorYear).toBeNull();expect((await GET(new NextRequest('https://sasha.invalid/api/operations/private-parties?studioId=5&startDate=2026-12-01&endDate=2026-12-14'))).status).toBe(403)
 }finally{vi.useRealTimers()}
})
it('keeps the expected denominator when a studio metadata row is missing',()=>{const d=currentPartyWindow(studios.slice(0,3),[],coverage,now,[1,2,3,4]);expect(d.requested).toBe(4);expect(d.combined).toBeNull();expect(d.studios[3].count).toBeNull()})
it('replays independently verified 5/3/11/4 using fixture rows, not production constants',()=>{
 const rows=[5,3,11,4].flatMap((n,i)=>Array.from({length:n},(_,j)=>({studio_id:i+1,source_class_id:String(1000+i*100+j),stage:'booked',event_date:'2026-12-15'})))
 const d=currentPartyWindow(studios,[...rows,rows[0],{studio_id:5,source_class_id:'9',stage:'booked',event_date:'2026-12-15'}],coverage,now)
 expect(d.studios.map(s=>s.count)).toEqual([5,3,11,4]);expect(d.combined).toBe(23)
 const html=renderToStaticMarkup(createElement(CurrentPartyWindowCard,{data:d}));expect(html).toContain('23 identified');expect(html).toContain('Not available');expect(html).toContain('not a verified source zero')
})
it('distinguishes a refreshed stored zero from missing coverage and withholds combined partial',()=>{const d=currentPartyWindow(studios,[],coverage.slice(0,3),now);expect(d.studios[0].count).toBe(0);expect(d.studios[3].count).toBeNull();expect(d.combined).toBeNull()})
it('uses local calendar dates, inclusive day1/day30 and ignores inquiries',()=>{const rows=['2026-12-14','2026-12-15','2027-01-13','2027-01-14'].map((event_date,i)=>({studio_id:1,source_class_id:String(i+1),event_date,stage:'booked'}));expect(currentPartyWindow(studios,rows,coverage,now).studios[0].count).toBe(2);const d=currentPartyWindow(studios,[],coverage,new Date('2026-12-15T05:30:00Z'));expect(d.studios[0].cutoff).toBe('2026-12-15');expect(d.studios[2].cutoff).toBe('2026-12-14')})
it('keeps unknown bookings visible and blocks conflicting aliases without selecting a winner',()=>{const d=currentPartyWindow(studios,[{studio_id:1,source_class_id:'1',stage:'booked',event_date:null},{studio_id:2,source_class_id:'2',stage:'booked',event_date:'2026-12-15'},{studio_id:2,source_class_id:'2',stage:'booked',event_date:'2026-12-16'}],coverage,now);expect(d.studios[0].unresolved).toBe(1);expect(d.studios[1].count).toBeNull()})
it('does not invent a mobile exclusion, marks stale refresh and rejects future refresh',()=>{const rows=[{studio_id:3,source_class_id:'10',stage:'booked',event_date:'2026-12-15',class_type:'Mobile Party'}];expect(currentPartyWindow(studios,rows,coverage,now).studios[2].count).toBe(1);expect(currentPartyWindow(studios,rows,[{studio_id:3,completed_at:'2026-12-10T10:00:00Z'}],now).studios[2].stale).toBe(true);expect(currentPartyWindow(studios,rows,[{studio_id:3,completed_at:'2026-12-16T10:00:00Z'}],now).studios[2].count).toBeNull()})
