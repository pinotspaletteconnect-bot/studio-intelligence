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
Not executed in this Windows environment: no psql was found. Do not treat JS/mock
tests as proof of actual PostgreSQL function, RLS/role, concurrent conflict,
transaction or production n8n transport behavior. Disposable native execution,
two-session conflict test and actual transport parity are release gates.

Before production: independently review source completeness and stable double-read
identity/state/date comparison for every studio; native migration/tenant tests;
review migration privileges/live mapping-view parity; review the guarded existing
n8n insertion and clock cadence; owner/coordinator clearance for migration/job/
deployment. Smoke test no-write then one bounded capture, verify raw/view/page
readback, zeros and expected studio denominator. No historical snapshot backfill.
Rollback disables the new capture branch, reverts dashboard commit, and retains
captured evidence. No source-booking edits or destructive down migration.
