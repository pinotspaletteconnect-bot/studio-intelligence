# Next30 days already booked — draft, not deployed

## Definition and source limits

This is a separate Private Parties section, independent of the retrospective
sales filter. For a local cutoff dateD, event datesD+1 throughD+30 inclusive
are counted once per verified source class ID. Example: Dec14,2026 cutoff,
Dec15,2026–Jan13,2027 compared with Dec14,2025 cutoff, Dec15,2025–Jan13,2026.
Both windows have30 calendar days, including across leap years. Staff and direct
online confirmations both belong; inquiries, holds and cancelled state at capture
do not. A later cancellation or reschedule cannot edit a committed census.

Use prospective **observed daily captures**, not invented end-of-day state. The
actual UTC capture time and studio timezone are disclosed. Captures last at most
15minutes, must stay within one local day, and require a stable/reconciled source
census. Prior-year deltas require local capture clocks within15minutes; otherwise
individual known counts remain visible but comparison is insufficient. Capture
at a consistent local time through n8n; do not relabel a morning read as midnight.
Combined counts require every selected studio, and deltas require every pair.
True complete zero is0; missing/partial/conflicting records remain insufficient.
Prior zero permits count difference but no percentage division.

Existing historical data is **not sufficient for this comparison**. Stage
observations record observation time, not a full source transition ledger, and
omit event date as known then. The current lead upsert replaces event_date.
first_booked_date, inquiry/created dates, paid dates, ever_booked and latest status
do not recover historical cancellations/reschedules or a complete staff+online
census. Never join old stages to current event dates. Current collector selectively
reads contact audits and does not establish an all-party2025 census.

Signed-in Admin Manage Party was accessible Dec14. The four-owned-location chooser
was present. A Gilbert Manage Party sample exposes a View Stage History link;
the inspected UI did not establish a complete confirmation/date/cancel/reschedule
ledger. No customer names, phones, emails or contact notes are retained in this
feature. Complete historical source coverage across all four is **unverified**.

## Read-only production milestone

At Dec14,2026 22:11:29–31UTC (17:11Eastern), an org1/account1-only SELECT of the
current reporting pipeline, exact event rangeDec15–Jan13, found:

| Studio | ID/location | Distinct booked source class IDs | Missing class identity rows |
|---|---|---:|---:|
| St.Matthews |1/19|5|0|
| ShortNorth |2/228|3|0|
| Gilbert |3/198|11|0|
| Jeffersonville |4/243|4|0|
| Combined |4mappedstudios|23|0|

These are **current warehouse pipeline observations**, not a source-certified
historical snapshot; they are not inserted into the new table. Source reads span
10:02–10:14UTC that morning, so no end-of-day claim. Live first stage observations
are Oct26,2026 for all four; information_schema confirms zero event_date columns
on that observation table. Studio timezones are America/New_York for1/2/4 and
America/Phoenix for3. No account2/HB records were queried or changed.

Follow-up signed-in Manage Party verification independently selected each of the
four locations and counted current rows with displayed Days Until Party1–30:
STM5, SN3, GIL11, JEF4, agreeing with the warehouse counts above. Today0 and
days31+ were excluded. Raw Manage Party rows total11/5/14/6 respectively; the
remaining rows are outside the window. No contact details were copied. Original
Gilbert location filter was restored. This validates visible current-stage/window
counts, **not** class-ID deduplication of all source channels or historic census
completeness. A Manage Party modal exposes ClassDate and View Stage History;
following its ordinary history link did not expose an enumerable full ledger.
The available current-stage/disposition surfaces do not establish a census of
deleted/previously-cancelled or rescheduled records at a2025 cutoff. Individual
surviving-party history is not evidence that all parties are represented.

No reliable Dec14,2025 denominator exists in verified evidence. Earliest honest
YoY is one calendar year after the **first actually validated prospective capture
for all requested studios**, with comparable capture times and both snapshots
present. No calendar date is promised before capture rollout. If first complete
capture were Dec15,2026, the first possible matching cutoff would be Dec15,2027.

## Implementation and existing ingestion integration

- Reporting service queries a security-invoker snapshot view through existing
  server access, explicitly scoped to permitted studio IDs and two calendar dates.
  An unapplied relation yields insufficient history; permission/other DB errors
  remain errors. Missing configured studios fail coverage rather than shrinking
  the denominator. Existing authenticated Private Parties API includes this model.
- New immutable snapshot migration is **unapplied**. Tables/view are inaccessible
  to public/anon/authenticated, RLS enabled, service_role has read only. A restricted
  SECURITY DEFINER capture RPC validates current account/studio mapping and timezone,
  bounded contemporaneous timestamps, minimized explicit class IDs/event dates,
  exact window, duplicates and digest shape. One record perstudio/localdate, no
  overwrites/deletes. Same exact committed run replays no-op; changed metadata or
  content conflicts. Unique conflict arbitration protects concurrent capture.
- `n8n/code/party-booking-pace.cjs` is a **source-contract adapter, no writer**.
  Rejects the legacy lead export. Requires protocol pts-confirmed-census-v1,
  matching configured studio/account/location/timezone, complete pagination,
  exact source row count, independently verified staff+online, cancellation state,
  current event dates and stable census. Unknown states/identities/date conflicts
  abort. Explicit staff/online records deduplicate only on shared verified classID.
  Emits only RPC facts: class IDs/dates, scope, capture times and content digest.
  n8n supplies and persists one runUUID; same payload/run is retried only after
  independently resolving uncertain acknowledgment. Adapter itself never sends.

The existing daily private-party job OHS6DmE8B6o4rNZF includes other studios.
**No live changes made.** Proposed insertion point after a fully reconciled source
result, before any state could be falsely reconstructed: a separate guarded branch
in existing ingestion, using the existing source auth and Supabase credential.
Scope from verified account1 targets exactly1–4; assert requested vs returned
studio set and mapping identity. Never rerun the broad shared importer to obtain
these snapshots, or affect HB. No parallel ingestion system or competing scheduler.
The current source collector cannot set the new coverage assertions honestly;
complete/stable census extraction and independent source reconciliation remain
the critical blocker before this branch can be wired/enabled.

## Validation and release gates

Local capture tests cover census zero/missing, complete counts/pagination, scope,
deduplication, unknown state, reschedule conflicts, cancelled state, bounded/future/
late capture, stable digest and PII exclusion. Service/API/render tests cover
calendar/leap/timezone boundaries, zero/priorzero, missing/partial/duplicate
snapshots, missing expected studio, partial combined, mismatched clock cutoff,
pagination, authorization and unapplied schema. Real API used by the page is
exercised with a dummy warehouse; this is not live deployed feature verification.
Production webpack build passes with dummy build-only environment. TypeScript
and new-file/service lint pass. Existing component still has its six pre-existing
unescaped-entity lint errors; unrelated strings were not rewritten.

`supabase/tests/party-booking-pace-dummy.sql` is a reproducible real-PG fixture for
a **fresh disposable DB named party_pace_dummy only**. Run from repository with
`psql -X -v ON_ERROR_STOP=1 -d party_pace_dummy -f supabase/tests/party-booking-pace-dummy.sql`.
It applies the actual migration against dummy mappings and checks zero, replay,
scope, immutable conflict, historical backdate refusal, grants/RLS and no HB row.

### Native CI result, December14 17:24Eastern

[Run49408100962](https://github.com/pinotspaletteconnect-bot/studio-intelligence/actions/runs/49408100962)
passed on implementation commitf991cf6533d7a9913f1920f3dd67884d915d78f9.
Fresh PostgreSQL17.6 and PostgREST13.0.7 services used dummy data only. Actual SQL
fixture/privilege assertions and all nine native scenarios passed:
1. Two sessions genuinely blocked on the same uncommitted unique key, then identical
   capture converged to one immutable row.
2. A different digest on the blocked second session failed without overwrite.
3. Explicit transaction rollback removed the entire capture.
4. HTTP named JSON parameters returned an object representation; complete0 and
   exact replay remained identical.
5. HTTP conflicting capture failed and independent view readback stayed unchanged.
6. Eastern/Phoenix local dates and explicit first/last window day identities survived
   the JSON/RPC roundtrip.
7. Duplicate party, unexpected PII field, wrong account and malicious identity failed
   atomically without creating a row.
8. Prior-year timestamps could not create a backdated snapshot.
9. The dummy other-account mapping and its absent snapshot stayed unchanged.

All11 adapter regression tests passed (43 focused JS/TS tests total). An earlier
native run found invalid mapping returned500 from SELECT INTO STRICT; mapping
validation now returns explicit22023/HTTP400, without weakening its rejection.
Confirmed/cancelled references to the same class also now block in either order.

CI scope was reviewed before push: no prior repository workflows were present.
This workflow triggers only same-repository pull_request to codex/auth-onboarding,
on branchcodex/private-party-booking-pace, with relevant test/source paths. Token
permissioncontents:read; checkout does not persist credentials. No secrets,
production endpoints, deployment actions, production environment, push trigger,
workflow_run trigger, or scheduler. Containers stop at job end. No software was
installed on Jeff's PC and no production DB/credential was accessed by the tests.
The HTTP test's service_role BYPASSRLS property is modeled only inside its fresh
dummy cluster; this is not a production role/grant change or verified live role.

This proves native SQL and the proposed JSON/PostgREST core transport contract,
**not** the deployed Supabase gateway/PostgREST version, n8n HTTP node response
configuration, production credentials/JWT/role/RLS or a real source-capture job.
Those remain read-only configuration checks and approved no-write/pilot gates.

## Exact rollout sequence — not executed

1. Review this tested candidate independently; keep PR142 draft until source and
   transport gates are satisfied. Native dummy CI can be repeated without any
   production connections.
2. Obtain a complete current census across staff+online including valid classIDs,
   explicit confirmation/current cancellation state and event date. Compare stable
   source double-reads and controls for each exact configured studio. Separately
   investigate whether a complete historic audit can enumerate non-surviving parties
   and every date/status transition; otherwise2025 remains insufficient. No replay
   of today's source creates history.
3. Read-only compare live mapping-view definition, timezone, service-role grants/RLS,
   intended n8n HTTP body/full-response shape and Supabase RPC gateway/version.
   Confirm the tested named-parameter payload and object response are handled as
   an acknowledged capture; uncertain acknowledgment means read back, not retry.
4. Obtain separate clearance for the exact additive migration, dashboard deployment
   and guarded existing-job modification. Do not infer that approval from this
   validation task. No schema/function or job is currently live.
5. Apply reviewed additive migration first under approved migration procedure;
   verify columns, grants, view and RPC signature read-only. Deploy the dashboard
   candidate only after its own clearance; no source bookings are edited.
6. Prepare the branch after the existing collector's completed/reconciled per-studio
   response, reusing secure auth/destination and original daily cadence. Guard
   org1/account1 targets exactly1–4 before capture, assert returned studio set and
   source coverage. Leave all other studios' existing paths untouched. No competing
   schedule or parallel writer. Use actual bounded capture times; do not call a
   morning read an EOD cutoff. Match local clocks within15minutes for YoY.
7. Run the approved authenticated no-write source comparison first, then one
   approved current studio capture with a persisted UUID/digest. Independently
   reconcile complete JSON acknowledgement, raw/view row, sourceclass set, local
   cutoff/window, counts and page output. Confirm no other snapshot changed.
8. Only after that pilot passes, capture the other three through the same guarded
   path. Verify all four and the combined denominator; prior-year missing stays
   insufficient. Verify the next scheduled collection and record actual first
   complete dates/times. No historical snapshot backfill or synthetic zeros.

Rollback disables the new capture branch, reverts dashboard commit, and retains
captured evidence. No source-booking edits or destructive down migration.
