begin;

-- Prospective immutable censuses, not inferred transitions or reconstructed history.
create table public.pts_party_booking_pace_snapshots (
  studio_id bigint not null references public.studios(id),
  account_id bigint not null references public.pts_integration_accounts(id),
  snapshot_date date not null,
  timezone text not null,
  captured_at timestamptz not null,
  completed_at timestamptz not null,
  window_start date not null,
  window_end date not null,
  source_run_id uuid not null,
  source_digest text not null check (source_digest ~ '^[0-9a-f]{64}$'),
  coverage text not null check (coverage in ('complete','partial')),
  definition_version integer not null default 1 check (definition_version=1),
  confirmed_parties jsonb not null check (jsonb_typeof(confirmed_parties)='array'),
  confirmed_count integer not null check (confirmed_count>=0),
  primary key(studio_id,snapshot_date),
  unique(studio_id,source_run_id),
  check (window_start=snapshot_date+1 and window_end=snapshot_date+30),
  check (completed_at>=captured_at and completed_at<=captured_at+interval '15 minutes'),
  check (confirmed_count=jsonb_array_length(confirmed_parties))
);
alter table public.pts_party_booking_pace_snapshots enable row level security;
revoke all on public.pts_party_booking_pace_snapshots from public,anon,authenticated,service_role;
grant select on public.pts_party_booking_pace_snapshots to service_role;

create view public.pts_party_booking_pace_reporting with (security_invoker=true) as
select studio_id,snapshot_date,timezone,captured_at,completed_at,window_start,window_end,
  confirmed_count,coverage,definition_version
from public.pts_party_booking_pace_snapshots;
revoke all on public.pts_party_booking_pace_reporting from public,anon,authenticated;
grant select on public.pts_party_booking_pace_reporting to service_role;

-- Called by the existing n8n ingestion boundary only after a complete, independently
-- reconciled staff+online census. Current lead imports do NOT meet this contract.
create function public.capture_pts_party_booking_pace(p_studio_id bigint, p_account_id bigint,
  p_run_id uuid, p_captured_at timestamptz, p_completed_at timestamptz,
  p_source_digest text, p_coverage text, p_parties jsonb)
returns public.pts_party_booking_pace_snapshots
language plpgsql security definer set search_path=pg_catalog,public as $pace$
declare v_zone text; v_date date; v_rows jsonb; v_result public.pts_party_booking_pace_snapshots;
begin
  select s.timezone into v_zone from public.studios s
    where s.id=p_studio_id and exists(select 1 from public.pts_collection_targets t
      where t.studio_id=s.id and t.account_id=p_account_id);
  if not found then raise exception using errcode='22023', message='Account/studio mapping mismatch'; end if;
  if v_zone is null or not exists(select 1 from pg_timezone_names where name=v_zone)
    then raise exception 'Verified studio timezone required'; end if;
  if p_captured_at is null or p_completed_at is null or p_run_id is null or p_source_digest is null
    or p_source_digest !~ '^[0-9a-f]{64}$' or p_coverage is null or p_coverage not in ('complete','partial')
    or p_parties is null or jsonb_typeof(p_parties)<>'array' or jsonb_array_length(p_parties)>10000
    then raise exception 'Invalid snapshot envelope'; end if;
  if p_completed_at<p_captured_at or p_completed_at>clock_timestamp()
    or p_completed_at>p_captured_at+interval '15 minutes'
    then raise exception 'Capture must be contemporaneous and bounded'; end if;
  v_date:=(p_captured_at at time zone v_zone)::date;
  if (p_completed_at at time zone v_zone)::date<>v_date then raise exception 'Capture crossed local midnight'; end if;
  if exists(select 1 from jsonb_array_elements(p_parties) r where jsonb_typeof(r)<>'object'
    or (select count(*) from jsonb_object_keys(r))<>2
    or not (r ? 'source_class_id' and r ? 'event_date')
    or coalesce(r->>'source_class_id','') !~ '^[1-9][0-9]*$'
    or coalesce(r->>'event_date','') !~ '^\d{4}-\d{2}-\d{2}$'
    or (r->>'event_date')::date not between v_date+1 and v_date+30)
    then raise exception 'Invalid minimized party identity or window'; end if;
  if (select count(*) from jsonb_array_elements(p_parties))<>
    (select count(distinct r->>'source_class_id') from jsonb_array_elements(p_parties) r)
    then raise exception 'Duplicate confirmed party identity'; end if;
  select coalesce(jsonb_agg(r order by r->>'source_class_id'),'[]'::jsonb) into v_rows from jsonb_array_elements(p_parties) r;
  -- Exact replay may return an already committed capture later; it cannot create history.
  select * into v_result from public.pts_party_booking_pace_snapshots where studio_id=p_studio_id and snapshot_date=v_date;
  if found then
    if v_result.source_run_id=p_run_id and v_result.source_digest=p_source_digest and v_result.confirmed_parties=v_rows
      and v_result.coverage=p_coverage and v_result.account_id=p_account_id and v_result.timezone=v_zone
      and v_result.captured_at=p_captured_at and v_result.completed_at=p_completed_at then return v_result; end if;
    raise exception 'Immutable snapshot conflict; inspect, do not overwrite';
  end if;
  -- Prevent loading today's state under yesterday's or last year's cutoff.
  if p_captured_at>clock_timestamp() or p_captured_at<clock_timestamp()-interval '30 minutes'
    then raise exception 'New capture must be contemporaneous'; end if;
  insert into public.pts_party_booking_pace_snapshots(studio_id,account_id,snapshot_date,timezone,
    captured_at,completed_at,window_start,window_end,source_run_id,source_digest,coverage,
    confirmed_parties,confirmed_count)
  values(p_studio_id,p_account_id,v_date,v_zone,p_captured_at,p_completed_at,v_date+1,v_date+30,
    p_run_id,p_source_digest,p_coverage,v_rows,jsonb_array_length(v_rows))
  on conflict(studio_id,snapshot_date) do nothing returning * into v_result;
  if v_result.studio_id is null then
    select * into strict v_result from public.pts_party_booking_pace_snapshots where studio_id=p_studio_id and snapshot_date=v_date;
    if v_result.source_run_id is distinct from p_run_id or v_result.source_digest is distinct from p_source_digest
      or v_result.confirmed_parties is distinct from v_rows or v_result.coverage is distinct from p_coverage
      or v_result.account_id is distinct from p_account_id or v_result.captured_at is distinct from p_captured_at
      or v_result.completed_at is distinct from p_completed_at
      then raise exception 'Immutable snapshot conflict; inspect, do not overwrite'; end if;
  end if;
  return v_result;
end $pace$;
revoke all on function public.capture_pts_party_booking_pace(bigint,bigint,uuid,timestamptz,timestamptz,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.capture_pts_party_booking_pace(bigint,bigint,uuid,timestamptz,timestamptz,text,text,jsonb) to service_role;
notify pgrst,'reload schema';
commit;
