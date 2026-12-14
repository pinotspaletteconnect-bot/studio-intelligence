import { describe,it,expect,vi } from "vitest"
import { compareBookingPace,paceWindow,getPartyBookingPace, type PaceSnapshot } from "@/lib/services/party-booking-pace"
import { PartyBookingPaceCard } from "@/components/studio/operations/party-booking-pace"
import {createElement} from "react"
import {renderToStaticMarkup} from "react-dom/server"
import {warehouse} from "./warehouse"
import {GET} from "@/app/api/operations/private-parties/route"
import {NextRequest} from "next/server"
import {getUserAccessContext} from "@/lib/auth/session"
const state=vi.hoisted(()=>({client:null as unknown}))
vi.mock("@/lib/supabase/server",()=>({get supabase(){return state.client}}))
vi.mock("@/lib/auth/session",()=>({getUserAccessContext:vi.fn()}))
const studios=[1,2,3,4].map(id=>({id,studio_name:String(id),timezone:id===3?"America/Phoenix":"America/New_York"}))
const now=new Date("2026-12-14T15:00:00Z")
const snapshot=(id=1,year=2026,count=4):PaceSnapshot=>({studio_id:id,snapshot_date:`${year}-12-14`,window_start:`${year}-12-15`,window_end:`${year+1}-01-13`,captured_at:`${year}-12-14T10:00:00Z`,timezone:studios[id-1].timezone,confirmed_count:count,coverage:"complete"})
describe("next30 booked at matched observed cutoff",()=>{
 it("has exact year crossing and leap-calendar30day windows",()=>{expect(paceWindow('2026-12-14')).toEqual({cutoff:'2026-12-14',start:'2026-12-15',end:'2027-01-13'});expect(paceWindow('2028-02-28').end).toBe('2028-03-29')})
 it("does not turn imported older leads or missing snapshots into zero",()=>{const d=compareBookingPace(studios,[],now);expect(d.combined.count).toBeNull();expect(d.studios[0].delta).toBeNull();expect(renderToStaticMarkup(createElement(PartyBookingPaceCard,{data:d}))).toContain('Insufficient history')})
 it("computes matched count and percentage only with both verified snapshots",()=>{const d=compareBookingPace(studios,[snapshot(),snapshot(1,2025,2)],now);expect(d.studios[0].delta).toEqual({count:2,percent:100});expect(d.combined.count).toBeNull()})
 it("keeps true zero distinct and avoids dividing by prior zero",()=>{const d=compareBookingPace([studios[0]],[snapshot(1,2026,0),snapshot(1,2025,0)],now);expect(d.combined).toMatchObject({count:0,previousCount:0,delta:{count:0,percent:null}})})
 it("combined waits for every selected studio, not3of3 returned",()=>{const rows=[1,2,3].flatMap(id=>[snapshot(id),snapshot(id,2025)]);expect(compareBookingPace(studios,rows,now).combined.count).toBeNull();expect(compareBookingPace(studios,[...rows,snapshot(4),snapshot(4,2025)],now).combined.count).toBe(16)})
 it.each([{coverage:'partial'},{window_end:'2027-01-14'},{confirmed_count:-1},{timezone:'UTC'},{captured_at:'2026-12-15T10:00:00Z'}])("rejects malformed or partial source scope %j",change=>{expect(compareBookingPace([studios[0]],[{...snapshot(),...change}],now).studios[0].count).toBeNull()})
 it("duplicate snapshot and future cutoff do not pick latest state",()=>{expect(compareBookingPace(studios,[snapshot(),snapshot()],now).studios[0].count).toBeNull();expect(compareBookingPace(studios,[snapshot()],now,'2026-12-15').studios[0].count).toBeNull()})
 it("does not compare morning against evening as matched cutoffs",()=>{const d=compareBookingPace([studios[0]],[snapshot(),{...snapshot(1,2025),captured_at:'2025-12-14T20:00:00Z'}],now);expect(d.studios[0].count).toBe(4);expect(d.studios[0].delta).toBeNull();expect(d.combined.delta).toBeNull()})
 it("uses studio local date across Eastern/Phoenix midnight",()=>{const d=compareBookingPace(studios,[],new Date('2026-12-15T05:30:00Z'));expect(d.studios[0].window?.cutoff).toBe('2026-12-15');expect(d.studios[2].window?.cutoff).toBe('2026-12-14')})
 it("queries paginated reporting entry point with explicit allowed scope",async()=>{const db=warehouse({studios,pts_party_booking_pace_reporting:[...studios.flatMap(s=>[snapshot(s.id),snapshot(s.id,2025)]),{...snapshot(),studio_id:5,confirmed_count:999}]},1);state.client=db.client;const d=await getPartyBookingPace('all',[1,2,3,4],now);expect(d.combined.count).toBe(16);expect(db.requests.filter(u=>u.pathname.endsWith('pts_party_booking_pace_reporting')).every(u=>u.searchParams.get('studio_id')==='in.(1,2,3,4)')).toBe(true);await expect(getPartyBookingPace('5',[1,2,3,4],now)).rejects.toMatchObject({status:403})})
 it("fails if even one expected studio is absent",async()=>{state.client=warehouse({studios:studios.slice(0,3)}).client;await expect(getPartyBookingPace('all',[1,2,3,4],now)).rejects.toThrow('Studio coverage incomplete')})
 it("an unapplied migration is insufficient, a real read failure stays an error",async()=>{const db=warehouse({studios});state.client=db.client;db.failures.set('pts_party_booking_pace_reporting',{code:'42P01',message:'missing'});expect((await getPartyBookingPace('all',[1,2,3,4],now)).combined.count).toBeNull();db.failures.set('pts_party_booking_pace_reporting',{code:'42501',message:'denied'});await expect(getPartyBookingPace('all',[1,2,3,4],now)).rejects.toMatchObject({code:'42501'})})
 it("serves insufficient history through Jeff's existing authenticated page API and denies other studios",async()=>{
   state.client=warehouse({studios}).client
   vi.mocked(getUserAccessContext).mockResolvedValue({organizationId:1,role:'owner',allowedStudioIds:[1,2,3,4],onboardingComplete:true,legalAccepted:true} as Awaited<ReturnType<typeof getUserAccessContext>>)
   const response=await GET(new NextRequest('https://sasha.invalid/api/operations/private-parties?studioId=all&startDate=2026-12-01&endDate=2026-12-14'))
   expect(response.status).toBe(200);const body=await response.json();expect(body.bookingPace.studios).toHaveLength(4);expect(body.bookingPace.combined.count).toBeNull()
   expect((await GET(new NextRequest('https://sasha.invalid/api/operations/private-parties?studioId=5&startDate=2026-12-01&endDate=2026-12-14'))).status).toBe(403)
 })
})
