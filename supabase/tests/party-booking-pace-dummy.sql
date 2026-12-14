\set ON_ERROR_STOP on
-- Fresh disposable database ONLY. Never run this fixture on the warehouse.
do $$ begin
  if current_database() <> 'party_pace_dummy' then raise exception 'Requires fresh party_pace_dummy database'; end if;
end $$;
do $$ begin
  if not exists(select 1 from pg_roles where rolname='anon') then create role anon; end if;
  if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated; end if;
  if not exists(select 1 from pg_roles where rolname='service_role') then create role service_role; end if;
end $$;
create table public.studios(id bigint primary key,timezone text);
create table public.pts_integration_accounts(id bigint primary key);
create table public.pts_collection_targets(studio_id bigint,account_id bigint);
insert into public.studios values(1,'America/New_York'),(2,'America/Phoenix'),(5,'America/Los_Angeles');
insert into public.pts_integration_accounts values(1),(2);
insert into public.pts_collection_targets values(1,1),(2,1),(5,2);
\ir ../migrations/20261214223000_party_booking_pace_snapshots.sql
create function pg_temp.must_fail(command text) returns void language plpgsql as $$
begin
  begin execute command; exception when others then return; end;
  raise exception 'Expected command to fail';
end $$;
create temp table fixture as select clock_timestamp()-interval '2 minutes' as started,
  clock_timestamp()-interval '1 minute' as finished, gen_random_uuid() as run_id;
do $test$
declare a public.pts_party_booking_pace_snapshots; b public.pts_party_booking_pace_snapshots; f record;
begin
  select * into f from fixture;
  a:=public.capture_pts_party_booking_pace(1,1,f.run_id,f.started,f.finished,repeat('a',64),'complete','[]');
  b:=public.capture_pts_party_booking_pace(1,1,f.run_id,f.started,f.finished,repeat('a',64),'complete','[]');
  if a is distinct from b or a.confirmed_count<>0 then raise exception 'Zero/replay mismatch'; end if;
  perform pg_temp.must_fail(format('select public.capture_pts_party_booking_pace(1,2,%L,%L,%L,%L,''complete'',''[]'')',f.run_id,f.started,f.finished,repeat('a',64)));
  perform pg_temp.must_fail(format('select public.capture_pts_party_booking_pace(1,1,%L,%L,%L,%L,''complete'',''[]'')',gen_random_uuid(),f.started,f.finished,repeat('b',64)));
  perform pg_temp.must_fail(format('select public.capture_pts_party_booking_pace(2,1,%L,%L,%L,%L,''complete'',''[]'')',gen_random_uuid(),f.started-interval '1 year',f.finished-interval '1 year',repeat('a',64)));
  if exists(select 1 from public.pts_party_booking_pace_snapshots where studio_id=5) then raise exception 'Other account touched'; end if;
  if has_table_privilege('authenticated','public.pts_party_booking_pace_snapshots','SELECT')
    or has_table_privilege('service_role','public.pts_party_booking_pace_snapshots','UPDATE')
    or has_function_privilege('authenticated','public.capture_pts_party_booking_pace(bigint,bigint,uuid,timestamptz,timestamptz,text,text,jsonb)','EXECUTE')
    then raise exception 'Unexpected privileges'; end if;
  if not (select relrowsecurity from pg_class where oid='public.pts_party_booking_pace_snapshots'::regclass)
    then raise exception 'RLS disabled'; end if;
end $test$;
-- No production binding or source data. Additional two-session conflict/transport
-- and real mapping-view parity remain release gates, even when this fixture passes.
select 'dummy snapshot assertions passed' as result;
