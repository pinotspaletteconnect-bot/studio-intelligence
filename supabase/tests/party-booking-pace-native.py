"""Disposable PG + PostgREST ONLY. No production endpoints, credentials, or data."""
import datetime as dt
import json
import os
import subprocess
import time
import urllib.request
import urllib.error
import uuid

assert os.environ.get('PGDATABASE') == 'party_pace_dummy'
assert os.environ.get('PGHOST') == '127.0.0.1'
assert os.environ.get('PGPORT') == '5432'
URL = 'http://127.0.0.1:3000'

def sql(q, fail=False):
    p = subprocess.run(['psql','-X','-v','ON_ERROR_STOP=1','-At','-c',q],capture_output=True,text=True,timeout=15)
    if fail:
        assert p.returncode != 0, 'Expected rejection'
    else:
        assert p.returncode == 0, p.stderr
    return p.stdout.strip()

def quote(v):
    return "'"+str(v).replace("'","''")+"'"

def payload(studio, zone='America/New_York', parties=None):
    now=dt.datetime.now(dt.timezone.utc)
    return dict(p_studio_id=studio,p_account_id=1,p_run_id=str(uuid.uuid4()),
        p_captured_at=(now-dt.timedelta(minutes=2)).isoformat(),p_completed_at=(now-dt.timedelta(minutes=1)).isoformat(),
        p_source_digest='a'*64,p_coverage='complete',p_parties=[] if parties is None else parties)

def call(p):
    args=[str(p['p_studio_id']),str(p['p_account_id']),quote(p['p_run_id']),quote(p['p_captured_at']),
        quote(p['p_completed_at']),quote(p['p_source_digest']),quote(p['p_coverage']),quote(json.dumps(p['p_parties']))+'::jsonb']
    return 'select row_to_json(r) from public.capture_pts_party_booking_pace('+','.join(args)+') r;'

def rpc(p, fail=False):
    req=urllib.request.Request(URL+'/rpc/capture_pts_party_booking_pace',data=json.dumps(p).encode(),
        headers={'Content-Type':'application/json','Prefer':'return=representation'},method='POST')
    try:
        with urllib.request.urlopen(req,timeout=15) as r:
            data=json.load(r)
            assert not fail, 'Expected HTTP rejection'
            assert r.status==200
            return data
    except urllib.error.HTTPError as e:
        assert fail and 400 <= e.code < 500, (e.code,e.read().decode())
        return None

def assert_case(name):
    print('PASS '+name,flush=True)

sql("insert into public.studios select n,'America/New_York' from generate_series(1001,1010) n; insert into public.pts_collection_targets select n,1 from generate_series(1001,1010) n;")
protected=sql("select row_to_json(s)::text from public.studios s where id=5")
assert sql("select current_database()")=='party_pace_dummy'
print('PostgreSQL '+sql('show server_version'),flush=True)

# Two distinct sessions: B must actually wait on A's uncommitted unique key.
def race(studio, different=False):
    a=payload(studio)
    b={**a, 'p_source_digest': ('b'*64 if different else a['p_source_digest'])}
    app='pace_a_'+str(studio)
    a_proc=subprocess.Popen(['psql','-X','-v','ON_ERROR_STOP=1','-At'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
    a_proc.stdin.write("set application_name="+quote(app)+"; begin; "+call(a)+" select pg_sleep(3); commit;\n")
    a_proc.stdin.close()
    deadline=time.monotonic()+10
    while time.monotonic()<deadline:
        if sql("select count(*) from pg_stat_activity where application_name="+quote(app)+" and wait_event='PgSleep'")=='1':
            break
        time.sleep(.05)
    else:
        raise AssertionError('Session A never reached held transaction')
    b_proc=subprocess.Popen(['psql','-X','-v','ON_ERROR_STOP=1','-At','-c',call(b)],stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
    blocked=False
    for _ in range(20):
        if sql("select count(*) from pg_stat_activity where wait_event_type='Lock' and query like '%capture_pts_party_booking_pace(%'")!='0':
            blocked=True
            break
        time.sleep(.05)
    assert blocked, 'Two-session unique conflict was not exercised'
    b_out,b_err=b_proc.communicate(timeout=15)
    a_proc.wait(timeout=15)
    assert a_proc.returncode==0, a_proc.stderr.read()
    assert (b_proc.returncode!=0)==different, b_err
    after=json.loads(sql('select row_to_json(s) from public.pts_party_booking_pace_snapshots s where studio_id='+str(studio)))
    assert after['source_digest']==a['p_source_digest'] and after['source_run_id']==a['p_run_id']
    if not different:
        assert json.loads(b_out)==after
    assert sql('select count(*) from public.pts_party_booking_pace_snapshots where studio_id='+str(studio))=='1'

race(1001)
assert_case('two-session identical capture converges to one immutable row')
race(1002,True)
assert_case('two-session conflicting capture rejects without overwrite')

p=payload(1003)
sql('begin; '+call(p)+' rollback;')
assert sql('select count(*) from public.pts_party_booking_pace_snapshots where studio_id=1003')=='0'
assert_case('transaction rollback removes the whole capture')

# Supabase service_role bypasses RLS. Reproduce that role property only in this
# disposable fixture; authenticated still has no access. No production role change.
sql('alter role service_role bypassrls; grant usage on schema public to service_role; notify pgrst, \'reload schema\';')
for _ in range(40):
    try:
        with urllib.request.urlopen(URL+'/',timeout=2) as r:
            if b'capture_pts_party_booking_pace' in r.read(): break
    except (urllib.error.URLError,TimeoutError): pass
    time.sleep(.25)
else: raise AssertionError('PostgREST schema never became ready')

zero=payload(1004)
result=rpc(zero)
assert isinstance(result,dict) and result['confirmed_count']==0, result
assert result['coverage']=='complete'
assert rpc(zero)==result
assert_case('HTTP named JSON parameters, complete zero, representation and exact replay')

bad={**zero,'p_source_digest':'b'*64}
rpc(bad,True)
with urllib.request.urlopen(URL+'/pts_party_booking_pace_reporting?studio_id=eq.1004') as r:
    rows=json.load(r)
assert len(rows)==1 and rows[0]['confirmed_count']==0
assert_case('HTTP conflict preserves full readback')

# Source dates in both local zones, actual class identity, JSON roundtrip.
for studio,zone in [(1005,'America/New_York'),(1006,'America/Phoenix')]:
    sql('update public.studios set timezone='+quote(zone)+' where id='+str(studio))
    local=sql('select (clock_timestamp() at time zone '+quote(zone)+')::date')
    d=dt.date.fromisoformat(local)
    p=payload(studio,zone,[dict(source_class_id='123',event_date=(d+dt.timedelta(days=1)).isoformat()),
                           dict(source_class_id='124',event_date=(d+dt.timedelta(days=30)).isoformat())])
    r=rpc(p)
    assert r['confirmed_count']==2 and r['snapshot_date']==local and r['timezone']==zone
    assert r['confirmed_parties']==p['p_parties']
assert_case('HTTP date-zone windows and explicit first/last day identity roundtrip')

p=payload(1007)
tomorrow=(dt.date.fromisoformat(sql("select (clock_timestamp() at time zone 'America/New_York')::date"))+dt.timedelta(days=1)).isoformat()
row=dict(source_class_id='555',event_date=tomorrow)
rpc({**p,'p_parties':[row,row]},True)
rpc({**p,'p_parties':[{**row,'customer':'must not persist'}]},True)
rpc({**p,'p_account_id':2},True)
rpc({**p,'p_parties':[{**row,'source_class_id':"1');select 1;--"}]},True)
assert sql('select count(*) from public.pts_party_booking_pace_snapshots where studio_id=1007')=='0'
assert_case('HTTP duplicate, PII field, scope and malicious identity rejection are atomic')

old=payload(1008)
old['p_captured_at']=(dt.datetime.now(dt.timezone.utc)-dt.timedelta(days=365)).isoformat()
old['p_completed_at']=(dt.datetime.now(dt.timezone.utc)-dt.timedelta(days=365,minutes=-1)).isoformat()
rpc(old,True)
assert_case('HTTP current state cannot be backdated into a prior year')

assert sql("select row_to_json(s)::text from public.studios s where id=5")==protected
assert sql('select count(*) from public.pts_party_booking_pace_snapshots where studio_id=5')=='0'
assert_case('out-of-scope account mappings and snapshot state unchanged')
print('Native dummy validation complete; production n8n/auth/gateway parity NOT tested.',flush=True)
