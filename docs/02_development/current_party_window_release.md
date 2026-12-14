# Current-only booking window release candidate

Separate from snapshot PR142, based on production067f712. Report-only: no schema,
writer, collector, workflow, credentials, schedules or dependency change.

The existing authenticated Private Parties API retains its studio access scope.
Its existing paginated current pipeline and complete-import coverage view supply
the new section. Each permitted studio uses its configured timezone and tomorrow
through day30 inclusive; sales filters do not change this rolling current window.
Explicit source classIDs deduplicate staff/online aliases. Mobile Party is retained
because there is no title/type exclusion of verified booked pipeline identities.
Conflicting dates withhold the studio count; missing dates/IDs are disclosed.
Missing studio metadata cannot shrink the expected denominator. Missing import
coverage is unavailable; refreshed stored0 is explicitly not a verified source0.
Refresh older than36hours withholds that studio count and the combined total,
while retaining the last import time. An invalid configured timezone withholds
only that studio instead of failing the existing API. No current row is promoted to a full
source census or a historical snapshot. Prior year is Not available, with no delta.

Independent signed-in source evidence from December14: Manage Party lists and
bounded calendar/detail controls match STM5/SN3/GIL11/JEF4,23 total for Dec15–Jan13.
Calendar321 rows,29 private candidates,23 Manage Party and6 inquiry/hold candidates.
Both read sets matched, plus partition unions matched full responses. Gilbert
952990 is an explicit Mobile Party and remains in the confirmed count. These
observations are fixtures/evidence, not hard-coded production values. Warehouse
read at22:11UTC had the same5/3/11/4; actual pipeline import reads were10:02–10:14UTC.
The candidate's fixture/API/card output matches those counts and displays refresh,
coverage limits and unavailable prior year. No fresh live browser or dashboard
read was performed in this release task because desktop control was stopped.

Repository coverage semantics: migration20261026213000 exposes the latest completed
run only when loaded_count=source_count and the run's currently stored lead count
matches. private-party-import-workflow.cjs sets completed_at=now() after verified
batch acknowledgements; the daily generator retains this completion step.
It is import completion time, not source observation/event time or proof of an
exhaustive confirmed-party census. Deployed view/function parity was not freshly
read during this revision; that remains a read-only release verification item.
Last year is unavailable because historical booking status and event dates as
known at each cutoff were not stored; today's bookings cannot reconstruct them.

Final tests cover the real authenticated page API/access rejection, real component
rendering, expected scope, zero/missing/partial, date boundaries, Eastern/Phoenix
midnight, Mobile Party, deduplication, invalid dates, unresolved IDs, stale/future
refresh, invalid configured timezones and conflicting aliases. All24 targeted
tests pass. TypeScript/scoped lint and production webpack
build use existing dependencies and dummy build-only environment. Existing main
Private Parties component has six pre-existing unescaped-entity lint errors;
unrelated strings remain untouched. No claim of a live deployed page is made.

Independent review before owner/coordinator release clearance: verify view coverage
semantics and tenant queries, fixture output, local window and disclosures. After
approved deployment, read the actual four-studio page/API against a fresh warehouse
SELECT/source comparison, verify date windows and displayed refresh, and confirm
all pre-existing reports remain intact. Both Railway services share the production
branch; check deployment health even though collector files are unchanged. No
migration or job execution is required. Roll back by reverting this report commit;
no data rollback or schedule changes. PR142 remains separately gated and untouched.
