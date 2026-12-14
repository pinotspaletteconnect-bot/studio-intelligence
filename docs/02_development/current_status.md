# Private-party booking pace drafted - December 14, 2026

Isolated prospective snapshot/report candidate adds Next30 days already booked with explicit local cutoffs, honest insufficient history, tenant scope and immutable capture contract. No migration, job or deployment is enabled. Current org1/account1 dated pipeline has23 class IDs (STM5/SN3/GIL11/JEF4); this is not a certified historical census. Live stage history lacks event dates. Full staff/online cancellation/reschedule census and real PostgreSQL/transport tests remain release gates. See party_booking_pace.md.

# Seating confirmation ordering fix prepared - December 14, 2026

Live St. Matthews class 943165 (The Dapper Snowman, December 14 6:30 PM)
has 23 Admin reservations versus 13 chart rows with 13 entered seats. Two
complete unpaged Admin reads contained the same 23 rows and headers, but six
row positions changed within the same orders. The collector's exact sequence
comparison rejects this harmless display reordering at seating-after.
Tomorrow's 943166 has six Admin reservations versus four chart rows. Gilbert
939945 also fails at seating-after; its exact internal difference is not yet
proven. Gilbert 939893/942897 instead have unavailable Admin class pages.

Prepared on current release branch codex/auth-onboarding at 125366b. The fix
compares complete row multisets without mutating output order or dropping
duplicate seats. Actual changes in every source column, multiplicities,
headers, pagination and malformed reads still fail closed. No destination
write, seating/attendance/formula handling, schema, authentication, workflow
or schedule change is included. Six new tests and ten existing route/session
tests pass. An anonymized replay of the two live 23-row reads fails the old
comparison and passes the new one. Syntax/startup-route checks pass.

Not deployed. Owner approval is required before merging/deploying the shared
collector and running protected catch-up pilots for the confirmed active
classes. Rollback is the single collector comparison commit; preserve all
chart contents, registered identities and source/audit history. Verify full
pre/post protected readbacks and current Admin counts during each pilot; do
not retire or retry unavailable class IDs without confirmed status.

# Private-party website funnel prepared - November 16, 2026

Feature branch `agent/sasha-production-funnel` is based on verified live source
`4b9714f` (`codex/auth-onboarding`). Authenticated `/marketing/sasha`, exact-period
reporting service, mapped GA4 sequential/traffic collector extension, tested
normalization/Looker rows, print styling, unapplied private SQL proposal and
disabled/manual n8n review artifact are implemented locally. No deployment,
production migration/workflow/configuration or email/schedule change was made.
Live sequential validation and separate rollout approvals remain required.
See `sasha_party_funnel.md` for exact methodology and dependencies.

Owner-corrected geographic scope is United States only. Definition version2 and
geographyUS now gate every source/warehouse/report/comparison/export contract;
legacy all-country data is not reused. Separate read-only US diagnostics and
saved/reloaded Explore country filtering match all three funnels exactly.
Whole-process US reach is verified separately (428 views/51 total users for
October19-November15); prior core no-row coverage remains unavailable. No US
warehouse loading or production rollout is claimed.

# Import recovery verified - October 30, 2026

Collector PR123/124 repair Homebase password-mode readiness and add tini process reaping; PR125 preserves repeated product occurrences with stable unique keys. All five PTS studios recovered October21/24/29 daily summaries:$25,972.43 net. All15 source summaries and25 product slices/658 rows match warehouse counts/quantities/revenue. All56 Homebase daily costs/hours for four configured studios October16–29 match source; missing October26–29 restored:$3,042.95/172.35 hours. Huntington Beach has no configured Homebase target.

Owner-approved PR126 reporting migration applied through Supabase SQL editor after exact view backups. Latest versions of stable PTS class IDs remove nine duplicate seats/$390.71 class net without deleting or rewriting raw history. All69 nonempty source class-date seat/source-revenue totals reconcile. Global third-party matching preserved37 credits/$1,975.05, zero lost matches. Daily verification now detects repeated source class IDs and passes with zero findings. Local monitor remains9 AM America/New_York. Existing production schedules/drafts unchanged; manual-only recovery copies retained for audit.

# Exclude Inactive inquiries from qualified private-party leads - October 27, 2026

Owner clarified Inactive dispositions are general questions or possible duplicate
inquiries, not actual private-party leads. Reporting service now retains raw
received records while separately returning qualifiedReceived/excludedInactive.
Exact Inactive disposition (case/whitespace normalized) is excluded from both
conversion numerator and denominator, estimated booked values, outcome stages
and lost-reason shares. Other disposition categories remain unchanged.
Current pipeline already excludes Inactive via source stage/disposition mapping.
Same rule applies per studio, month and prior-year cohort. UI labels qualified
leads, shows excluded counts in comparisons/studio/month tables and an audit note
with raw=qualified+Inactive. No source records are deleted or deduplicated by guess.
Daily ingestion/observation history is unchanged and automatically reflects edits.
Actual event-date party counts/revenue remain unchanged.
Sep1-Oct27 four studios:161dated inquiries=149qualified+12Inactive;41qualified
bookings;conversion27.5%(previous25.5%);75qualified losses(previous87).
39reporting/access tests pass, including inactive prior bookings, all-inactive
cohorts and historical comparisons. Live independent read-only raw/excluded/
qualified-booking/reason counts pass for current and historical cohorts.
No schema, source collection, schedule or access changes.

# Private-party disposition reasons and donut chart - October 27, 2026

Existing collector, lead history, daily observations and reporting view already
preserve source_disposition. No migration, source refresh or schedule change is
needed. Reporting service now groups only lost leads in the selected original
inquiry-date cohort by their recorded reason, counting each lead once and showing
share of lost leads. Missing/Active/Unknown/Dispositioned causes show Not specified;
no cause is inferred from guest contact notes. Prior booked/later-lost leads stay
in the loss breakdown without changing verified conversion.
Dedicated page adds a donut wheel, total in the center, matching color/count/share
table and explicit inquiry-date versus disposition-date explanation. Existing
studio authorization and complete-import gating apply. Table supports accessibility
and narrow screens. Joined Public Class remains a lost private-party opportunity,
not an assertion of lost public-class revenue. Undated inquiries are excluded.
Verified warehouse categories: Not Responding, Inactive, Not Enough Interest,
Joined Public Class, Date Not Available, Too Expensive, Spam, Bad Contact Information.
Sep1-Oct27 four-studio cohort87lost; Not Responding53(60.9%). Since2024,2221dated
lost leads.38reporting/access tests, lint, production build pass; independent
read-only reason totals/history checks run with the live reporting test.

# Average revenue per party comparison - October 27, 2026

Added Average revenue per party row to the combined prior-year card. Reuses the
existing weighted service average (recorded class sales plus fees divided by
reported parties), with service-calculated percent and dollar differences for
one/two years prior. Missing history stays unavailable; zero prior averages do
not create a percentage. Unpaid named-painting parties remain in the denominator,
as the caption explains.37 reporting/access checks pass, including average
comparison and missing baseline. No collection, schema, schedule or access changes.

# Average party volume comparison - October 27, 2026

Added Average guests per party to the shared prior-year comparison card, with
selected, one-year and two-year values and percentage/absolute changes.
Service calculates recorded guest seats divided by reported parties; no UI
business calculations. Display uses one decimal place, unavailable without party
records. Unpaid selected-painting parties remain in the denominator and can
have zero guests recorded; the caption makes this limitation explicit.
37 reporting/access checks pass, including weighted totals, missing values and
prior-year average changes. Lint/build verification and deployment recorded with
this release. No schema, collection, schedule or access changes.

# Retain real unpaid parties; confirmed marketing placeholders only - October 27, 2026

Owner confirmed Gilbert10/25, Short North10/17 and St. Matthews10/3 are marketing
listings, but Jeffersonville10/10 Spooky Trio is a real unpaid party. Correction
to PR116: selected-painting parties remain even with no recorded guests/revenue.
Only empty No Painting Selected / Coming Soon placeholders require actual guest,
class-sale or fee evidence; capacity alone is insufficient. No title-to-customer
mapping or payment assumptions. The shared filter applies to details and summaries.
Live read-only regression checks explicitly exclude33080/41305/45163 and retain
37324. October four-studio count26, revenue10074.24, average387.47. The earlier25
count was overbroad and is superseded by this owner-confirmed interpretation.
37 reporting/access tests, live detail/summary reconciliation, lint/build pass.
No lead, warehouse, source-party, scheduling or authentication changes.

# Exclude capacity-only private-party marketing listings - October 27, 2026

Found four October source-classified private-party listings with capacity but
zero guests, class sales and fees. Prior filter counted capacity as evidence for
No Painting Selected and accepted any other title, admitting Coming Soon and
Spooky Trio as well. Shared historical private-party filter now requires recorded
guests, class sales or fees, independent of title; capacity alone is insufficient.
Attended free and fee-only parties remain. Mobile Events logic stays unchanged.
The rule applies to party details, dedicated party history and operations class
summaries. Current detail coverage continues to block historical fallback from
restoring excluded records. Aggregate-only older sales lack event-level evidence
and remain subject to the existing coverage disclosure.
October four-studio verification:25 parties instead of29; revenue10074.24 stays
unchanged; average402.97. Excluded IDs33080,41305,45163,37324. Lead pipeline and
conversion rules, schemas, source data and daily workflows are unchanged.
37 reporting/access tests, lint, production build and read-only live reporting
verification pass. Deployment pending.

# Minimum-guest refresh verified - October 27, 2026

Reconciled production refresh completed2026-10-27T12:55:51UTC for all5 studios:
1115/1156/860/257/811 rows (4199 total), all source/loaded/identity counts match.
Independent verification of the five St. Matthews October conversions confirms
minimum counts10,10,10,8,15 and estimated values300,300,300,312,585: total1797.
All five now have usable values and no parsing warnings. Daily scheduling remains
unchanged; the collector fix is deployed in PR114. Combined comparison card PR115
is ready to merge now that the source refresh has completed.

# Combined private-party comparison card - October 27, 2026

Prepared one comparison card with Selected period, Prior period, Change,
Two years prior, Change columns. Period dates and matched sales cutoffs stay in
column headers; metric definitions, access and calculations are unchanged.
Horizontal scrolling supports narrow screens. Lint and production build pass.
Release waits for the already-running minimum-guest data refresh so the collector
is not restarted during an active source job.

# Minimum-guest private-party values - October 27, 2026

Owner requested range/open-ended attendance support using minimum guests.
Collector normalizes exact counts, ascending ranges (including en/em dash) and
N+ to their minimum integer. Reversed/ambiguous/invalid counts remain null with
parse warnings. Prices and deposits keep their existing numeric validation.
Existing expected_headcount field now holds minimum expected guests for ranges;
no schema or ETL changes. Reporting still multiplies that count by quoted price.
Dashboard explains the conservative calculation and shows valued/converted
booking coverage per studio, explicitly marking incomplete totals.
The five verified St. Matthews October conversions have counts 10-15,10,10-15,
8+,15-20 at prices30,30,30,39,39: minimum estimated total1797, previously300.
Verified: 19 collector/job/ETL/auth tests;36 dashboard reporting/access tests;
lint and production build. Deployment and data-refresh verification pending.

# Private-party explanations and prior-year comparisons - October 27, 2026

Prepared: inquiry-month attribution example and same-calendar-date comparisons
one and two years earlier, limited to history since 2024. Service-calculated
changes cover leads, parties, actual revenue and conversion percentage points.
Completed-day sales cutoffs match across years; leap days clamp to February 28.
Older cohorts have longer to convert; these are eventual conversions known today,
not past as-of rates. Missing sales remain unavailable; zero baselines have no
percentage change. Current pipeline and organization authorization are unchanged.
Verified: 36 reporting/access tests, lint, production webpack build and live
read-only prior-year cohort counts. No schema, collector or schedule changes.

# Daily private-party refresh verified - October 26, 2026

First background refresh succeeded in 11m38s; completed 2026-10-27 01:25:04 UTC
(October 26, 9:25 PM Eastern). Independent read-only verification confirmed
all five configured studios, matching source/loaded/current-row counts, unique
studio/lead identities, and completed coverage. Counts: St. Matthews 1115,
Short North 1155, Gilbert 860, Jeffersonville 257, Huntington Beach 810; total
4197. Huntington Beach gained one new active inquiry. Unknown dates remain401.
Gilbert pipeline is12 new /0 deposit requested /6 booked, date-independent.

Published production workflow: OHS6DmE8B6o4rNZF, Daily background refresh,
5 AM America/New_York, v1 execution order,1-hour timeout, progress saved.
Superseded synchronous workflow3kug1PWOcquUvDWc is unpublished; failed audit
record preserved. PR112 production commit642a35accc51984a466b54999d2cf08094d60dca
contains the timeout fix.17 collector/job/ETL/auth checks pass; dashboard build,
lint and34 reporting/access tests passed for the pipeline release. No schema,
authentication, credential or organization-access changes. User explicitly
approved the immediate test and its retry. No approval remains outstanding.
Verifier: automation/pts/verify-private-party-daily.cjs --after=2026-10-27T01:13:00Z
Evidence: ignored output/private-parties/first-daily-refresh-success.png.

# Daily private-party refresh and current pipeline - October 26, 2026

Owner requested daily server-side updates and active pipeline counts independent
of date filters. Current pipeline includes all new inquiries/date requests,
deposit requests and Manage Party bookings, including undated/older inquiries.
Conversion and completed/lost outcomes remain inquiry-cohort metrics. Existing
organization/studio access filters remain in effect for both queries.

New authenticated collector route /pts/private-party-leads refreshes source
stages/values and includes known warehouse identities to preserve transitions.
Credentials resolve through the existing account broker; collector performs no
warehouse writes. Old active inquiries remain available outside the 2024 history
cutoff and continue to refresh after closing. Known provenance is reused, but
current stages/values are always fetched fresh. Failed workers drain before the
account queue releases. Larger identity payloads are authenticated and scoped.

Isolated n8n workflow: Daily 5 AM America/New_York, configured studios, sequential
collector requests with retry, strict complete-identity/count validation before
writes, bounded upserts through existing RPC, per-studio reconciliation/coverage.
No public webhook, hardcoded studio mappings or credential changes. Existing
stage observations preserve history. No new schema required. Pending deployment,
first live refresh/reconciliation and publication of scheduled workflow.

# Private Parties live verification and count correction - October 26, 2026

Signed-in report verified for organization 1: St. Matthews, Short North,
Gilbert and Jeffersonville. Huntington Beach belongs to organization 3 and
remains excluded by existing organization access; all five histories are stored.
October: 62 dated leads, 15 conversions (24.2%), estimated converted value
$2,479 (6 usable quotes, 9 missing). 307 undated records in this organization.
2024 onward: 3,080 dated leads, 824 conversions (26.8%).

Found summary counted placeholder classes excluded by individual sales detail.
Reused production placeholder/before-opening/no-evidence filters; retained
current-date precedence so historical aggregates cannot restore placeholders.
October corrected: 29 parties, revenue unchanged $10,074.24, average $347.39.
Gilbert: 6 parties/$1,950.24/average $325.04. Read-only warehouse reconciliation,
34 reporting/access/live tests and full webpack build passed. Correction release
in progress within the approved page deployment. No schema, source data,
credentials or access rules changed.

# October 26  Private-party history imported; approved page release

All five studios have reconciled 2024+ private-party history: 4,196 records,
401 unknown inquiry dates retained outside dated conversion. Dedicated page
shows inquiry cohorts, conversion, estimated converted value and party sales.
Owner approved deployment; production-compatible release in progress.
See `private_party_reporting_rollout.md`.

# October 26, 2026 - Seat-sales comparison correction

Prepared class-event fallback for missing studio/dates; Gilbert October1-25
553 seats versus same-weekday prior695, YTD7065 versus prior8112.
Reporting tests and lint pass. Deployment authorized October26; validation
and release in progress. See gilbert_seat_sales_gap_20261026.md.

# Studio Intelligence Current Status

## October 19, 2026 - STM seating repairs and product perks verified

Spooky Gnome now uses KLR with its original exact hidden backup. The approved
room mapping correction is applied. Main W8:X8 was unmerged in the master and12
registered charts without changing existing import values or protected work;
held927728 was recovered through the same immutable run and verified13 guests.
PR101/102 are deployed: existing Reserved filters and duplicate calendar month
controls are handled reliably. Fresh source-only discovery reads25 complete
events, reuses existing files, and has only unsupported event931231 for review.
All11 current public targets passed combined manual protected-cell checks.
Friday Main now has21 guests. Ghosty Girly imported8 and repeated with0 writes
after narrowly reconciling identical purchaser display rows with actual unnamed
order reservations. Native06/08/09 append CAN/CP/CPM by exact order and quantity,
retaining existing perks. Today's four guests have CPM; repeats write0. The
staff-edited product summary2 versus Admin4 is preserved for review. Seating,
attendance, formulas and actual staff verified unchanged.96 automation tests and
10 isolated collector checks pass. No new schema, grants or credentials.
Scheduled170636 passed T-2h with0 writes; discovery170644 completed with0 new
files. Fourteen historical failures retain verified recovery references, and both
temporary repair workflows are archived. Painting It Forward931231 (Who Rescued
Who?, October21) awaits an owner decision about adding that class type.
STM schedules remain ON at the approved timing; other studios remain off/unbound.
Private-party forms still refresh only at creation. See
automation/seating-charts/REPAIRS_ROLLOUT.md. Earlier checkpoints below are
historical; their room/import/product holds are superseded by this evidence.


## October 19, 2026 - St. Matthews seating schedules ON

PR99 (01fbb389) is deployed. Private migration006 passed transactional access,
concurrency and protected-result checks; native05/06/08/09/10 are published.
STM alone is enabled: seven-day creation discovery every15 minutes, 02:00 local
refresh, T-24h, T-6h/-5h/-4h/-3h/-2h and final T-75m. One studio lane, durable
milestone keys and per-class cutoff prevent overlapping jobs and replay bursts.
Manual170284 and automatic170306 completed with protected cells unchanged;
automatic170293 added two Friday Main guests (19 total) without changing seats,
formulas or attendance. Spooky Gnome931961 is held separately after its source
room changed; owner confirmed KLR, but replacing the blank seating layout awaits
specific approval. Discovery170315 created seven ready files but its follow-up
refresh failed; later discoveries reused them without duplicate copies. Seven
new class refreshes need review. Five guest/staff targets completed safely twice,
while products have no new claims; class927728 retains a staged reservation run
and must not be blindly retried. The rollout is enabled but not fully healthy.
Private party forms are
filled at creation; periodic party-form refresh is not implemented. Other studios
remain OFF and need dedicated Google accounts plus differing layout tests.
See automation/seating-charts/SCHEDULE_ROLLOUT.md for evidence and recovery.


## October 19, 2026 - All STM class types live and verified

Owner confirmed all classes. PR104 is deployed; native06/08/10 and the scoped
studio class-type policy are live. Regular, Marketing Event, Little Brushes,
Painting It Forward and virtual class variants use mapped seating layouts;
private/mobile parties retain information forms and holidays are skipped.
Who Rescued Who?931231 created its Main chart:5 reservations, automatic repeat0
writes, stable guest rows and no reviews. Seating, attendance, formulas and staff
are unchanged. Discovery170768 returned review[] and0 new files. STM schedules
remain ON at the agreed timing. Other studios remain off/unbound pending their
connections/layout verification.97 automation and20 collector/route checks passed.
See automation/seating-charts/ALL_CLASSES_ROLLOUT.md for live evidence and rollback.
Earlier notes about the Painting It Forward eligibility decision are superseded.

## October 19, 2026 - STM product refresh manual pilot verified

Protected /pts/class-products collector (PR97), private migration005 and native
07/08/09 workflows are deployed. First/repeat runs imported four Reserved
cheese/meat voucher units into exactly J25/R25, then wrote0. Combined execution
170249 verified guests/staff before products; seating, attendance and formulas
unchanged, no review items.05 now calls combined09;07 remains manual-only. KLR
master now has Main-equivalent product boxes at rows19-21; new copies inherit it.
Only exact configured product names are accepted. RLS/service-only product-run
state retains immutable source/plans and completion evidence. Schedules remain
OFF; other studios, live public KLR products and scheduled dispatch untested.
Checkpoint: automation/seating-charts/PRODUCTS_ROLLOUT.md.


## October 19, 2026 - STM private-party deposit and staff-note mapping verified

PR95 and bounded migration004 are deployed. Actual party936089's linked $100
deposit was filled/read back in native form C9. New private forms copy explicit
POS staff notes to matching fields, retain full comments in C23, and place an
unambiguous minimum paid-seat count in H4 plus its full statement in C13.
Expected headcount never supplies that minimum. This party's comments and
minimum source are blank. Owner confirmed defaults: adult8/kids10; Tuesday is
Bachelorette (adult), so H4 now shows8. Blank POS notes add no specific
instructions; explicit minimum notes override defaults, while unmapped party
types remain for review. Defaults are private STM configuration.

20 creation/private-write and14 source tests pass. Native04/05 saved code matches
source exactly; migration rollback/access checks pass. Three ready workbooks and
four public revision2 targets remain intact with no leases. Only C9 changed in
the existing file; seats, attendance, formulas and staff notes remain protected.
Scheduled updates remain OFF. Ready forms are not reinitialized; periodic
private-form refresh is future work. Details: automation/seating-charts/CREATION_ROLLOUT.md.


## October 19, 2026 - STM overlap creation manual tests verified

Owner-approved PR93 collector/Main21-KLR22 deployment and private migration003
are active. Three native files cover Oct19 class931956, Oct20 private936089 with
class931957, and Oct23 classes931961/931962. Four public targets imported4/5/0/17
reservations; private parties get only an information form. All four complete and
repeat checks passed: same files/rows, zero repeat writes, actual staff readback,
unchanged seating T/formulas U/attendance AB, no reviews or leases, revision2.
Original pilot remains revision4/nine guests/no lease. 88 local checks pass.

Clean native03/04/05/06 workflows are in Seating Charts; superseded drafts and
one-time recovery are archived with history preserved. 06 is published only for
nested calls, with no scheduler/webhook;04 saved selector reloaded/read back the
three approved IDs. Staff overflow shares the second existing name label without
omitting people. Follow-up source/evidence: PR94 and

automation/seating-charts/CREATION_ROLLOUT.md. Schedules remain OFF. Private-only
live-file testing, scheduled dispatch and other studios remain future work.

## October 19, 2026 - STM staff and reservation manual pilot verified

Owner-approved closure of the two older editor tabs restored the n8n runner.
Staff updates are enabled only for the existing manual STM target. Native full
runs170008/170010 passed in40.504s/37.552s: nine stable reservation rows, verified
staff headers, zero writes/review items, unchanged seating/attendance/formulas.
Warehouse revision4/five staff-ledger entries/no lease verified.71 local checks
pass; latest12 staff/workflow checks rerun successfully. Owner confirmed the
live class staff after initially looking at a different class. All schedules
remain OFF;03 is saved read-only. Creation/overlap/party/other-studio execution
remains incomplete. Checkpoint: automation/seating-charts/PILOT_ROLLOUT.md.

## October 18, 2026 - STM reservation refresh manual pilot verified

Owner approved deployment, database changes and manual tests with schedules OFF.
The separate automation/seating-charts directory and n8n Seating Charts folder
contain the scoped workflow. The deployed collector reuses the current Vault
broker and account queue. Two private RLS tables/four service-only RPCs passed
rollback and access checks before migration.

Real runs168282/168286 passed: nine reservations, stable rows, no duplicates or
review items, and unchanged seating T, formulas U and attendance AB. Both wrote
zero cells because the pilot was current, including four guest labels. Actual
update/addition writes passed in a separate synthetic copy. 63 local checks pass.
02 remains unpublished/manual-only; 03 is a read-only audit. Creation/overlap,
party forms, other studios and recurring rollout remain incomplete.
Checkpoint: automation/seating-charts/PILOT_ROLLOUT.md.

October 5 ZIP-map navigation fix prepared locally (not deployed): default view
uses a 25-mile radius around the configured studio, independent of top-10
outliers. Rankings remain complete. Users can show all top ZIPs or select a
ZIP to center it, drag or use arrow keys to pan, and zoom up to 12x. ZIP and
circle labels retain their screen size. No warehouse, ETL, or metric changes.
Validation: two focused regression tests, full lint, and production webpack
build with placeholder Supabase settings pass. Authenticated browser checks
and production deployment remain pending.


September 25 PTS Class Sales backfill verification: a Huntington Beach workbook
completed workflow 11 (execution 120160). The collector parsed 490 source rows
for the scoped studio, and the warehouse upsert returned 325 grouped records.
The dashboard nevertheless reported zero because the workflow final response
contains a warehouse row rather than the collector rowCount. The dashboard
now omits the count when the workflow does not explicitly provide one. The
shared SASHA PTS Backfill webhook credential was configured before this run.

September 25 GA4 partial-period fix: the studio comparison shows observed
values when requested days are missing, with explicit partial-day labels.
Daily active-user averages divide by loaded days. Changes remain unavailable
until both metric periods are complete; key events use separate country-data
coverage. Empty periods and undefined ratios remain unavailable. This
supersedes the incomplete-period hiding described in the September 21 entry.
Validation: 67 tests passed, two opt-in live tests skipped, full lint and
production webpack build passed with placeholder credentials. Live warehouse
freshness and authenticated browser verification remain pending. No collection,
schema, or workflow changes.

September 24 PTS backfill deployment: PR #72 was merged into the Railway
production branch. Railway reports the dashboard and collector deployments as
active; the collector PTS health endpoint returned HTTP 200. The dashboard
backfill route redirected an unauthenticated check to sign-in as expected.
A controlled Huntington Beach workbook upload and warehouse row verification
remain pending because the source workbooks were not available in this session.
No production import was triggered by this release check.

September 24 PTS historical backfill fix prepared locally: Product Sales and
Class Sales workbook uploads now resolve active PTS studios through the
existing broker and tenant-scoped studio selection instead of the collector's
four-studio pilot list. Class Sales uses the configured studio timezone.
Published n8n workflows 10 and 11 were inspected; they forward the selection
and resolve the warehouse tenant by studio ID. Local workbook and access tests
passed. Controlled Huntington Beach uploads remain pending.
See docs/02_development/pts_backfill_user_upload.md.

**Version:** 4.1  
**Last updated:** July 31, 2026

## Purpose

This is the fast-changing source of truth for what is implemented, deployed, actively being built, and planned next. Durable vision belongs in `project_blueprint.md`; architectural rules belong in `docs/01_architecture/architecture.md`.

## Overall Status

September 28 PTS order-geography repair: workflow 31's production loader consumed
only the first collector response, dropping the second PTS account and its
Huntington Beach orders. The revised loader processes and validates all account
responses before upsert and is now published. A controlled draft run loaded 36 September 27 orders,
including nine Huntington Beach orders with nine billing ZIPs and $484.25 in
booked sales; the warehouse query confirmed those nine rows. A scoped
September 23-26 backfill then upserted 68 Huntington Beach orders totaling
$5,238.65; 64 had source ZIPs, and warehouse dates/counts/sales reconciled.
The next scheduled multi-account run still needs observation. PR #76 deployed
the dashboard map change on Railway; it requests missing 2020 Census ZCTA
boundaries by ZIP so California and future studios can render without another
regional geometry file. The Huntington Beach reporting view has 61 ZIP/date
rows across 48 ZIPs for September 23-27. Authenticated visual map verification
remains open because the browser session redirects to sign-in. Lint, TypeScript,
focused tests, and build passed.
See `huntington_zip_repair_rollout.md` for the verified counts and rollout steps.

September 24 Huntington Beach onboarding pilot: Jennifer English's existing identity now owns a separate Huntington Beach organization and Pacific-time studio. Her Duff organization membership was suspended and its four studio grants were removed. The production dashboard now has PTS_VAULT_ONBOARDING_ENABLED=true after confirming dashboard and collector broker settings were present; Railway reports a successful configuration deployment. Jennifer saved PTS account 2, and studio 5 is mapped to PTS Huntington Beach location 194. A read-only direct PTS test accessed the September 23 Sales Report and found 15 summary rows; no first warehouse import is verified. The dashboard now supports adding a PTS login in Settings, updating an existing PTS username and password, and mapping a studio created before its PTS account. The September 24 Railway dashboard deployment completed successfully. The production collector was not exercised end to end because the local collector token returned 401; the first automated collection and warehouse import remain pending. See the test-user guide in docs/00_overview/test_studio_onboarding_guide.md.

September 21 local GA4 addition (not deployed): the North America page shows
a side-by-side studio table with all ten KPIs, current and comparison values,
and absolute/relative changes. The existing studio/date/comparison filters apply;
rate differences use percentage points. Missing or incomplete studio periods
remain unavailable, with day coverage shown. Daily and country-key-event reads
are paginated, and custom-period daily averages use each periods own length.
No warehouse, collection, or workflow changes. Validation: five focused GA4
regression tests, full lint, and production webpack build passed with placeholder
build credentials. Live-data and browser visual verification remain pending.

September 21 Operations addition (local, not deployed): all 14 Operations KPI
cards now use the Executive dashboard's studio breakdown layout, including
its three labor cards. All Studios shows studio values on the right, stacking
at narrow widths; a selected studio retains the single total. Existing card
links and comparisons remain. Studio calculations reuse reconciled reporting
rows, distinguish unavailable sources from zero, and preserve existing
imported-day average-sales semantics. No schema or workflow changes.
Validation: 43 automated tests and full lint pass; production build passes
with webpack and placeholder build credentials. Two opt-in live tests are
skipped; authenticated visual verification and deployment remain pending.

September 21 production release (PR #67, `21a7c51`): the Executive dashboard's ten KPI
cards and three labor cards show studio-level values beside portfolio totals
when All Studios is selected. Breakdowns use the existing authorized, dated
service results; booking cards retain yesterday's booking date. Missing studio
source data remains unavailable, revenue per seat and lead time are calculated
per studio, and labor rows include each studio's percentage of sales. Cards
stack their breakdowns at narrow widths. No warehouse or workflow changes.
Validation: 18 focused regression tests and full lint pass. Production build
passes using webpack and placeholder build credentials; Turbopack rejects the
shared dependency junction in this isolated checkout. Railway confirmed successful deployment September 21; authenticated visual
verification remains pending.

September 19 Eulerity release: `/marketing/eulerity` replaces its placeholder
and now includes selected-period GA4-attributed Eulerity paid revenue and ROAS
in each studio total. Attribution is not allocated across individual channels.
Missing attribution and zero/incomplete spend produce unavailable ROAS.
The channel-by-studio costs/results comparison covers all authorized studios.
Shared dates, complete-period weighted peer CPC, missing-data labels, and
existing production membership controls are preserved. The original feature
branch based on the older root checkout is superseded by
`codex/eulerity-production`. Verified 36 regression tests, full lint/build, and
read-only live reconciliation against the current marketing report. Deployment
verification is recorded in `eulerity_comparison_rollout.md`.

September 6 release preparation: reporting pagination, duplicate-read reduction,
completed Eastern dates, service-level studio checks, and collector protection
are verified on the actual production branch. Existing organization/studio
membership controls are preserved. The older root checkout's proposed
replacement authentication is superseded. See `astra_reliability_rollout.md`.

August 29 local addition: Marketing tourism indicators classify captured PTS
billing ZIPs against each studio's state and report out-of-state order/sales
shares, source states, and ZIP detail. The report is explicitly an order-based
proxy, not guest attendance. Deployment and live-data validation are pending.

August 31 local refinement: Jeffersonville's tourism report now reads a
configuration-driven Louisville metro local market from its PTS integration.
The populated list contains 95 Kentucky ZIP codes assigned to Bullitt,
Jefferson, Oldham, Shelby, and Spencer counties in the July 2023 Census/OMB
Louisville MSA; those orders stay in the ZIP-known denominator but no longer
count as tourism. Henry, Meade, and Nelson counties remain tourism. Migration
and live-data validation are pending.

August 28 addition: studio ZIP-map targeting circles support overlapping
editable radii, address or coordinate centers, and owner/admin-controlled saves
in existing PTS configuration. Feature deployed via PR #56; live saving exposed
a same-origin rejection. A local repair uses the configured public app origin
instead of the internal request URL. Repair rollout and successful live-write
validation are pending; see `map_target_circles.md`.

Update: origin repair deployed via PR #57; live save/reload remains unverified.
Target ZIP outlines are implemented locally (not deployed): per-studio lists,
configurable border color, no target fill, persistent settings alongside circles,
and warnings for ZIPs absent from regional boundary assets.

The foundational collection platform and the first dashboard architecture are implemented. Development has shifted from infrastructure-first work toward reporting views, interactive dashboards, comparative analytics, and AI-ready business intelligence.

```text
External source
  â Playwright or API collector
  â Express endpoint
  â n8n ETL/orchestration
  â Supabase warehouse
  â SQL reporting views
  â Next.js services and API routes
  â dashboards, automation, and AI
```

The collection, ETL, warehouse, and frontend layers are considered stable patterns. New work should extend those patterns rather than introduce parallel architectures.

## Platform Components

| Area | Technology | Current role | Status |
| --- | --- | --- | --- |
| Collection service | Node.js, Express, Playwright | API and browser-based source collection | Production foundation |
| Deployment | Railway, Docker | Hosts the `playwright/` collector | Production |
| Orchestration/ETL | n8n | Scheduling, validation, transformation, retries, auditing, warehouse loading | Production |
| Warehouse | Supabase PostgreSQL | Configuration, history, facts, reporting views | Production |
| Dashboard | Next.js 16, React 19, TypeScript | Business intelligence UI | Active development |
| Source control | GitHub | Code, documentation, review workflow | Production |

## Production Integrations

August 28 incident: Meta and Eulerity morning imports failed in their Vault
brokers on Supabase target reads (`PGRST303`), surfaced incorrectly as 404.
A targeted request-isolation, no-cache, and bounded-read-retry repair is locally
verified; production deployment and recovery are pending. See
`marketing_refresh_incident_20260828.md` for evidence and rollout status.

| Integration | Collection path | Warehouse state | Status |
| --- | --- | --- | --- |
| Google Analytics 4 | API/n8n | `ga4_daily_metrics`, `marketing_attribution_daily` | Production Vault-backed owner OAuth workflows |
| Eulerity | Playwright/Express/n8n | `eulerity_daily_metrics`, `eulerity_daily_spend`, `eulerity_daily_budget_allocation` | Production Vault-backed workflow |
| Meta Business Ads | Meta Graph API/Express/n8n | `meta_ads_daily` | Production |
| Meta Page Insights | Meta Graph API/Express/n8n | `meta_page_insights_daily` | Production |

The GA4 Google OAuth app is published to Production. Owners and administrators
can rotate an expired or revoked GA4 refresh credential in place from Settings;
the reconnect path updates the existing Supabase Vault secret and preserves all
property-to-studio mappings. Migration `20260820120000` and the dashboard repair
were deployed August 20, 2026. After reauthorization, workflows 25, 26, and 30
completed successfully and GA4/Eulerity-attribution facts were reconciled
through August 19 for all four studios.

Meta Ads and Page Insights share the authentication and Graph API foundation in `playwright/services/meta/`. Studio and account assignment remains configuration-driven through `studio_integrations`; source account IDs must not be hardcoded.

Meta Ads and Page Insights now run on production Vault-backed workflows `27 - Meta Paid Vault Daily Import` (`z5Mww3blBHS89UYu`) and `28 - Meta Pages Vault Daily Import` (`7OMm5L5fprv3Lh5o`). Owner/admin OAuth, automatic long-lived-token exchange, Vault-only credential storage, asset discovery, explicit studio mapping, collection, and warehouse reconciliation are verified across all four studios. The former global-token workflows are unpublished and retained for rollback. Follow `docs/02_development/meta_multi_account_migration_phase1.md` for the cutover record.

## Planned or Incomplete Integrations

| Integration | Status |
| --- | --- |
| Weather reporting | Planned/warehouse work requires verification before being called production |
| Google Business Profile | Planned |
| Reservation/POS systems | Planned |
| Accounting automation | n8n is the operator and credential boundary for the private multi-studio accounting workflow. The QuickBooks warehouse foundation remains available for audit/history, and a controlled sandbox run imported 89 accounts, 26 vendors, 68 posted transactions, and 81 lines with writes disabled. QuickBooks setup, OAuth, mapping, and broker routes have been removed from SASHA. Production QuickBooks authorization, four Gmail connections, classification proposals, approvals, attachments, and ledger writes remain pending. |
| Homebase labor | API collection is blocked by Homebase's All-in-One tier requirement. A local browser replacement now uses one encrypted owner login, collects company timesheets one day at a time for today plus the prior 14 days, discards employee identity, and returns studio/day hours and estimated wages. Migration, deployment, credential upgrade, controlled validation, and workflow cutover remain pending. |
| Google Ads and Microsoft Ads | Planned |
| Organic social content/creative ingestion beyond current Page Insights | Planned |
| MNTN Connected TV | Vault-backed workflow `16 - MNTN Vault Daily Import` (`QVxPXBbcDOWihWF0`) refreshes all active mappings for the prior 35 days daily at 5:15 AM. Gilbert, St. Matthews, and Short North reconciled at 35 rows each during the August 10 cutover; Jeffersonville is mapped for a future launch and validly returns zero rows until its advertiser is live. The former credentialed workflow is unpublished rollback only. |

The unpublished workflow `15 - PTS Multi-Account Shadow Dispatcher`
(`m9v7NXpkX9SDulqa`) is the validated Phase 2 foundation for configuration-driven
PTS collection. Its August 9, 2026 manual test read four active
`pts_collection_targets` rows and emitted one account job. It has no schedule,
does not call PTS, does not retrieve secrets, and does not write warehouse data.
Production workflows 05, 06, 07, 12, and 13 remain unchanged.

## Warehouse

### Configuration

- `organizations`
- `brands`
- `studios`
- `studio_integrations`
- `integration_runs`

### Current marketing facts

- `ga4_daily_metrics`
- `marketing_attribution_daily` (production source/medium facts; controlled 30-day validation completed for all four active GA4 studios July 28, 2026)
- `ga4_source_medium_performance` (production classified source/medium reporting view)
- `ga4_north_america_daily_metrics`, `ga4_north_america_breakdown_daily`,
  `ga4_north_america_content_daily`, and `ga4_north_america_event_daily`
  (additive migration deployed August 17 with RLS verified; dashboard is
  implemented locally, while ETL workflow expansion, first load,
  reconciliation, and application deployment remain pending)
- `marketing_reporting_sources` (production directory for scalable global, organization, brand, and studio source presentation)
- `eulerity_daily_metrics`
- `eulerity_daily_spend`
- `eulerity_daily_budget_allocation`
- `meta_ads_daily`
- `meta_page_insights_daily`
- `mntn_daily_metrics` and `mntn_performance_daily` (MNTN modeled and last-touch Connected TV attribution; rolling 35-day refresh contract)

The live Supabase schema is authoritative. Update `docs/01_architecture/schema.md` whenever tables or views change.

### Current PTS facts

- `pts_sales_daily_summary` â one summary row per studio and report date
- `pts_non_class_sales_items` â one product line per studio, report date, and
  source row hash; customer names are excluded
- `pts_class_sales_daily` â one latest-observed class event per studio and
  stable source event key; the published daily workflow refreshes the prior 14
  completed event days at 5:00 AM America/New_York
A newly onboarded PTS organization lacked product and class reporting
mappings, leaving category cards at zero despite successful backfills.
Its mapping configuration has been repaired, and a dashboard change to
seed same-brand mappings during PTS studio onboarding awaits release.

- `pts_class_type_mappings` and `pts_product_reporting_mappings` â governed
  organization-level mappings for operations reporting groups
- `pts_class_type_sales_daily` and `pts_product_sales_daily` â replacement
  range-load facts grouped by embedded event/sale date; deployed schema is
  ready for controlled Short North validation
- `pts_class_sales_reporting`, `pts_product_sales_reporting`, and
  `pts_daily_operations_reporting` â service-role reporting views that preserve
  source grains while exposing class, product, and daily operations metrics
- `pts_class_type_sales_daily_reporting`,
  `pts_product_sales_daily_reporting`, and `pts_operations_daily` â replacement
  reporting layer that avoids double-counting Product Sales amounts
- `pts_reservation_bookings`, `pts_reservation_bookings_reporting`, and
  `pts_reservation_booking_daily` â privacy-safe reservation order facts and
  exact daily gross booked-seat/booked-sales reporting

## Dashboard State

Implemented foundation:

- Next.js App Router application in `dashboard/`
- Owner/administrator Settings includes a unified Integration Setup area for
  PTS, Textellent, GA4, Meta Business, Eulerity, and MNTN. Each guide explains
  what information is needed and where to find it. PTS and Textellent retain
  their Vault-backed forms. MNTN now also has a locally implemented
  owner-authorized Vault form and atomic studio/advertiser mapping. Its schema
  is deployed; application deployment, shadow workflow, and cutover are still pending. GA4 has a deployed owner-authorized OAuth flow: one Google connection can expose one or many properties, refresh credentials are encrypted in Vault, and discovered properties map explicitly to studios. Meta now has a deployed owner OAuth and Vault connection with explicit ad-account and Page mapping; its production workflow cutover remains pending shadow reconciliation.
- Shared application context for active studio and common dashboard state
- Invite-only Supabase Auth foundation with SSR cookie sessions, login,
  password recovery, protected routes, onboarding, logout, owner/admin user
  invitations, recovery-aware setup-link resends for incomplete invited users,
  login-route forwarding for Supabase invite/recovery credentials so email
  links always continue to first-password setup,
  owner-protected per-user role and studio-access management,
  reversible membership suspension, a server-enforced 30-minute inactivity
  timeout with a five-minute warning, a 12-hour absolute session limit, and
  security headers. A versioned Terms and Privacy foundation is implemented locally. It includes
  public draft policy pages, separate required acknowledgements, a current-version
  access gate for pages and APIs, append-only acceptance evidence, and an
  owner/administrator acceptance-status view. Migration `20260811220000` and
  the matching dashboard release are deployed. The policy language
  requires attorney review before broad commercial release. Owners and administrators also have a persistent Workspace
  Setup checklist that derives studio, PTS mapping, user, and five-feed data
  readiness from live configuration and warehouse records. Every dashboard API now authenticates the
  caller, rejects unauthorized studio IDs, and scopes portfolio queries to the
  user's assigned studios. Migration `20260805110000` is deployed and provides
  profiles, organization memberships, studio grants, and non-secret integration
  references. The protected dashboard is deployed as an isolated Railway
  service at `https://proud-manifestation-production-3f2d.up.railway.app` from
  branch `codex/auth-onboarding`; first-owner bootstrap remains pending.
- Studio list API: `/api/studios`
- Marketing summary API: `/api/marketing/summary`
- Supabase access isolated behind frontend services
- Reusable dashboard toolbar, studio selector, and metric cards
- Marketing Performance overview with paid CPC, attribution-ready revenue/ROAS
  cards, separate Meta Ads and Eulerity spend trends, studio-level daily
  Eulerity attributed ROAS, paid-platform share, supported-funnel stages, and
  Meta organic coverage
- Daily Eulerity ROAS supports dated strategy-change annotations for all studios
  or one studio. Owners and administrators can record and remove categorized
  budget, targeting, creative, bidding, structure, offer, or other changes;
  viewers see the resulting vertical chart markers and supporting notes.
  Migration `20260816120000` is deployed.
- GA4 source/medium performance table with curated paid, direct, Google Organic,
  social, tourism, and Constant Contact email reporting; Facebook Organic and
  Instagram Organic remain separate, incidental referrals roll up, and raw
  attribution is preserved. Dedicated Constant Contact classification migration
  `20260812210000` was deployed August 12, 2026.
- Working 7-, 30-, and 90-day marketing filters
- Permanent drill-down routes for GA4, Meta Ads, Meta Organic, and Eulerity
- Dedicated GA4 North America dashboard implemented with summary KPIs,
  daily audience trends, country/city/device/operating-system breakdowns,
  source/medium acquisition, top pages, events, and ecommerce. Its API reads
  only the new North America-filtered facts and deliberately does not fall back
  to global GA4 totals. Migration `20260817120000` is deployed, and production
  workflow 30 completed a supervised 35-day load for the United States, Canada,
  and Mexico. Workflow 30 is published on a daily 6:45 AM Eastern schedule,
  and the dashboard was deployed through production branch
  `codex/auth-onboarding` on August 17, 2026.
- MNTN Connected TV dashboard card with delivery, modeled attribution,
  studio-level modeled ROAS, last-touch attribution, CPM, cost per verified
  visit, and cost per conversion
- Operations Performance dashboard backed by PTS Daily Sales and Product Sales,
  with completed-day sales, F&B sales/share, revenue per seat, F&B per seat,
  seats sold, class sales, daily trends, studio-level total sales, seats sold,
  and F&B share on the portfolio KPI cards, and expandable F&B
  subcategory/item detail
- Operations date controls include completed-day rolling ranges, month to date,
  the last complete month, and calendar weeks aligned Monday through Sunday.
  KPI cards show absolute and percentage change against either the immediately
  preceding equal-length period, the same weekdays 364 days earlier, or an
  explicitly selected custom comparison range.
- A dedicated Operations Year-over-Year Period Comparison page defaults to the
  most recently completed MondayÃ¢â¬âSunday week and supports month, rolling, and
  custom date ranges. Matching compact horizontal tables separate operating
  performance from detailed product sales and group both by studio; each
  cell emphasizes the current-year value, shows the same period for the prior
  two years, and displays the current-versus-prior-year delta. Weekly periods
  remain weekday-aligned, while other ranges retain matching calendar dates.
- Operations summary combines the preserved range-load history with the
  reporting views fed by workflows 05â07. Current production rows take
  precedence by studio/date on overlap. Product queries explicitly paginate
  Supabase results so F&B, candle, food, and art-supply history is not truncated
  at the API's 1,000-row response limit.
- Operations class-type metrics merge event-level production rows from
  `pts_class_sales_reporting` with aggregate Class Sales backfill rows from
  `pts_class_type_sales_daily_reporting`, preferring production by studio/date
  on overlap so historical Regular, Little Brushes, and other governed types
  remain complete without duplication.
- Current Operations totals and Daily Operating Detail use the class-reported
  seats and sales columns from `pts_daily_operations_reporting`, keeping KPI
  totals consistent with the class-level rows displayed in the drill-down.
- Recurring PTS completed-class and product collectors now select studios
  through the underlying Kendo location widget, avoiding animated dropdown
  interception. Workflow 07 was rerun successfully for July 21-August 3 and
  replaced 160 class rows; the Gilbert Moondancing row was verified at 6 seats,
  $238.68 class sales, $33.04 product sales, and $271.72 net sales. Workflow 07
  retains its 8:00 AM run and now reconciles again at 10:30 AM Eastern;
  workflow 06 retains its 8:00 AM run and also reconciles at 10:30 AM Eastern.
- F&B KPI totals use item-level Product Sales when that studio/date detail is
  available, falling back to the daily summary only when detail has not been
  loaded. This keeps the KPI and F&B breakdown on the same source.
- Daily Operating Detail drill-down for a selected studio and date, with an
  event-level class grid covering painting, time, governed and source class
  type, room, attendance, capacity, lead time, and sales. Portfolio selection
  presents every studio in a separate section for the chosen date.
- Private Party and Mobile Events KPI cards link to completed-day drill-downs
  with expandable studio sections and event-level seats, capacity, and revenue.
- PTS classes whose painting name begins with `Available for` are governed as
  marketing availability placeholders. They are excluded from upcoming-class,
  Executive, Daily Operating Detail, Private Party, and Mobile Event metrics
  and drill-downs. All other painting values remain included, including
  `No Painting Selected`, `Coming Soon`, and zero-seat or zero-revenue rows,
  because those can represent real parties that have not selected their art or
  received reservations yet. Classes scheduled before 4:00 AM in the studio's
  configured local timezone are treated as inquiries and excluded from both
  upcoming and completed party reporting. Completed `No Painting Selected`
  parties are also excluded when capacity, seats, class sales, and fee sales
  all remain zero; upcoming rows retain them because they may still convert.
- Operations product reporting excludes zero-dollar items labeled as preorders
  from displayed quantities because PTS uses them as website placeholders;
  paid preorder sales remain included.
- Upcoming Classes dashboard, service, API, and warehouse schema are
  implemented, and migration `20260731160000` is deployed to Supabase. The page
  is designed for a daily 90-day future Class
  Sales snapshot and exposes current capacity/revenue plus consecutive-day net
  seats and revenue pickup. Published workflow `12 - PTS Upcoming Class
  Snapshots` replacement runs daily at 7:30 AM America/New_York and replaces the current
  snapshot by studio. Its July 31, 2026 validation loaded 700 future classes:
  146 St. Matthews, 233 Short North, 215 Gilbert, and 106 Jeffersonville.
  The Executive and Upcoming Classes morning cards sum current seats sold and
  class-plus-fee revenue for classes occurring today. Exact gross prior-day
  booked seats and sales remain available from the PTS Reservations grid via
  published workflow `13 - PTS Reservation Bookings Import`, scheduled daily at
  6:00 AM America/New_York. Its August 1 production validation loaded all four
  studios: 111 ordered seats, 107 active seats, 2 refunded seats, 2 held seats,
  and $4,166.20 gross booked sales.
- PTS order geography and discount enrichment is active in production. The
  collector reads five-digit `BillingZip` plus item-level discounts at one row
  per order, and the dashboard exposes ZIP, booked-sales, average order value,
  revenue-share, and discount-use reporting. Existing eastern and Arizona
  studios use bundled 2020 Census map boundaries; the local repair adds on-demand
  boundaries for other regions. Workflow 31 is published at 6:30 AM Eastern,
  but its published loader currently omits accounts after the first. The
  multi-account correction passed a controlled draft run and awaits publication.
  Huntington Beach's historical order gap remains to be backfilled.

- The upcoming-class ingestion contract now preserves the nullable PTS calendar
  Display Name separately from the painting. The current-week party drill-down
  presents it as Title between Date and time and Event; snapshots collected
  before this addition display a dash rather than an inferred title.
- Executive headline KPIs include exact prior-day gross booked seats and sales
  from `pts_reservation_booking_daily`; the wide-screen KPI grid uses five
  columns. A compact connector-health bar on the Executive page derives PTS,
  Textellent, GA4, Meta, Eulerity, and MNTN status from tenant-scoped credential
  and studio-mapping records, flags incomplete or expiring connections, and
  links directly to each connector's Settings section. The Textellent Automation page now has a migration-ready,
  disabled-by-default implementation for per-studio low-reservation class
  alerts, shared account routing, encrypted API auth codes, custom messages,
  transient PTS Seating Chart phone access, and phone-free send auditing. The
  live Seating Chart row count is the final enrollment authority, so held or
  rescheduled seats do not inflate eligibility and only active seating-chart
  purchasers are selected as recipients. The
  database migration and dashboard page are deployed. Vault-backed PTS and
  Textellent credentials, the current PTS CalendarView and Seating Chart parser,
  a six-class preview simulation, and a controlled one-time Textellent send are
  validated. The disabled workflow artifact `14 - Textellent Low Reservation
  Class Alerts` implements configuration discovery, local-date preview, database
  claims, execution, and phone-free completion auditing. Collector deployment
  and a scheduled single-studio validation remain pending. Seating Charts remains
  a planned workspace.
- Headline marketing spend and attributed ROAS use the same Meta-plus-Eulerity
  scope. MNTN spend and modeled attribution remain separate because MNTN uses a
  different view-through attribution model and is not connected by most users.

Known incomplete surfaces:

- Public onboarding is not launch-ready until production transactional SMTP is
  configured and recovery delivery is validated. Controlled onboarding uses a
  one-time-displayed, 24-hour temporary password. Invited memberships remain
  excluded from tenant RLS, first login is forced through permanent-password
  creation, and manager/viewer studio grants are assigned before credentials
  are issued. Workspace Setup now exposes actionable controlled-readiness
  checks for business structure, validated Vault credentials, studio/account
  mappings, active users, and current five-feed first-run coverage. Its public
  launch gate remains incomplete until custom SMTP is validated and
  `AUTH_CUSTOM_SMTP_CONFIGURED=true` is deliberately set in production.

- Production authentication activation has the canonical Site URL, Railway
  `APP_URL`, and publishable-key configuration in place. It remains pending
  redirect allow-list and email-template configuration, custom SMTP and abuse
  controls, first-owner bootstrap,
  and cross-tenant security testing. Supabase Vault-backed PTS credential entry,
  password reauthentication, a dedicated collector broker, and configuration-
  driven account/studio targets are implemented locally. Production remains
  disabled until migration `20260805190000`, broker variables, deployment, and
  a controlled new-account login/report validation are complete.

- An owner-only Settings form for adding a studio through an existing
  organization PTS account is implemented locally. It stores only studio
  metadata and the non-secret PTS location ID, validates tenant ownership of
  the selected brand and credential reference, and creates the PTS mapping.
  The live `studios.id` column was verified as an existing `GENERATED ALWAYS`
  identity backed by `studios_id_seq`; existing IDs 1-4 remain unchanged and
  the next studio will receive ID 5. Production deployment remains pending.

- Manual Product Sales history is submitted through the administrator-only
  SASHA backfill page. SASHA calls the published, header-authenticated workflow
  `10 - PTS Product Sales Backfill`; users receive only a processing state and
  sanitized success or failure and never see n8n. The production gateway and
  Railway configuration are deployed. A controlled warehouse-writing upload
  remains pending a confirmed studio workbook. A July 30 sample parsed 186 detail rows after excluding its
  totals row, representing 232 units and $1,825.07 in net sales; it was not
  warehouse-loaded because the source studio was not confirmed.

- Manual Class Sales history is submitted through the same SASHA page and the
  published, header-authenticated workflow `11 - PTS Class Sales Backfill`.
  It uses the existing `pts_class_type_sales_daily` natural keys and dashboard
  reporting path. Production configuration is deployed; a controlled upload
  remains pending a confirmed studio workbook. An
  August 3 sample workbook parsed 402 rows spanning January 1 through July 1;
  it was not warehouse-loaded because the source studio was not confirmed.

- PTS Daily Sales, Product Sales, and Class Sales collection are deployed to
  Railway. Daily
  Sales summary upserts are validated for all four studios for July 28, 2026.
  The published `06 - PTS Product Sales Import` workflow collected and upserted
  47 product lines for the same date across all four studios. A same-date rerun
  retained 47 unique IDs while refreshing update timestamps. Product Sales runs
  daily at 2:00 AM using the previous completed America/New_York business date.
  The published `07 - PTS Class Sales Import` workflow collected, validated,
  and upserted 158 unique class events across all four studios for July 16â29,
  2026. It refreshes the prior 14 completed event days daily at 5:00 AM.
  Broader controlled historical backfill remains incomplete.
- Workflow 06 stopped after the range-enabled Product Sales collector response
  omitted the legacy `reportDate` field required by its validation node. The
  collector response now restores `reportDate` while retaining `fromDate` and
  `toDate`; deployment and a controlled workflow rerun remain pending.
- Workflow 06 also exposed a PTS Run-navigation race that could click Excel on
  the pre-run grid and wait five minutes for a download that would never fire.
  The collector now waits for completed navigation and Kendo loading, retries
  export through the grid API, and reports the failing studio code. A subsequent
  empty-import defect showed that hidden stale grids could still win report
  selection and that PTS initializes the product grid only after its Product
  Sales Details tab is activated. Product Sales now explicitly opens that tab,
  requires a visible completed grid, prefers a populated candidate, logs its
  grid counts, and fails instead of silently succeeding when a populated grid
  produces an empty workbook parse. The August 4 controlled rerun for report
  date August 3 completed after deployment settled, parsed 24 product rows, and
  successfully upserted all 24 rows through workflow 06.
- Optional ClassPop revenue collection is implemented from PTS's Third Party
  Class Credits Report. Each studio has an off-by-default Settings toggle;
  enabled studios collect through the existing Vault account and account queue.
  The privacy-minimized warehouse table excludes customer names, preserves
  applied and original credit amounts, and augments class and daily revenue
  only for exact, unambiguous class matches. Migration `20260810120000`, the
  collector route, dashboard UI, and workflow 23 were deployed August 10,
  2026. Gilbert is enabled and workflow 23 is published at 8:30 AM daily. Its
  controlled validation loaded 21 rows: 18 matched, 3 remained excluded as
  unmatched, and $542.08 was applied to 6 completed classes. All other studio
  toggles remain off.
- The range-export replacement remains implemented in Supabase for controlled
  reconciliation, but its daily production loading is not active. Do not point
  dashboards back to it until an all-studio daily load and reconciliation are
  validated.
- Reciprocal benchmark storage and CPC display behavior are prepared, but the
  owner-facing participation control must remain unavailable until login and
  organization-role authorization are implemented.
- Several domain pages are placeholders
- Marketing source drill-down charts and tables are incomplete
- GA4 source/medium mapping coverage requires ongoing curation; unmapped traffic remains explicitly labeled
- GA4 owner OAuth is operational for the current authorized account, but the Google OAuth app remains in Testing. Before broad owner onboarding, move the app to In production and complete Google's brand and `analytics.readonly` sensitive-scope verification. Until then, access is limited to configured test users, the unverified-app lifetime user cap applies, and testing-mode refresh tokens may expire after seven days.
- Comparison-period behavior needs end-to-end completion
- The legacy `marketing_daily_summary` view is driven by GA4 dates. The Marketing Performance service now builds a complete source-date timeline from GA4, Meta Ads, Eulerity, and Meta Page Insights so source-only dates are retained; this should eventually move into a unified reporting view.
- Executive, financial, customer, and settings experiences are not production
  complete. Operations now includes summary and class-level daily reporting,
  but comparisons and broader operational sources remain incomplete.
- AI insight cards are planned

Do not infer feature completeness from the presence of an empty route file.

## Current Development Priorities

1. Complete unified marketing reporting views and confirm metric definitions.
2. Complete GA4, Meta Ads, Meta Organic, and Eulerity drill-down reporting.
3. Build the executive dashboard on validated reporting views.
4. Add studio comparison and ranking experiences.
5. Establish repeatable dashboard verification and end-to-end testing.
6. Prepare AI-ready reporting views and insight contracts after metrics are trusted.
7. Begin financial, operations, and customer dashboards only when their source data is available.

## GA4 OAuth Production-Readiness Checkpoint

Complete this checkpoint before GA4 onboarding is offered broadly or the platform
is scaled toward hundreds of owner accounts:

1. Establish a stable SASHA custom domain and verify its ownership in Google Search Console.
2. Publish an accessible product homepage, privacy policy, and Google-data deletion/revocation instructions on that domain.
3. Confirm the OAuth consent screen, support contacts, production redirect URI, and Google branding are accurate.
4. Keep requested permissions to the minimum required identity scopes plus `analytics.readonly`.
5. Record an end-to-end demonstration of owner sign-in, consent, property discovery, explicit studio mapping, and resulting GA4 reporting.
6. Change the Google OAuth audience from Testing to In production and submit the brand and sensitive-scope verification request.
7. Validate token renewal, reconnect, revoke, deletion, tenant isolation, quota monitoring, and audit behavior after approval.

The current architecture remains one OAuth connection per owner access set, not
one connection per studio. One owner connection may map one or many accessible
GA4 properties. Verification removes the unverified-app onboarding ceiling for
approved scopes and is required before a target such as 400 platform users can
be treated as supported self-service onboarding.

## Sign-In and Onboarding Checkpoint

When authentication and new-customer onboarding are implemented, circle back to
the reciprocal benchmark feature before either workflow is considered complete:

1. Add an organization-level benchmark participation choice to onboarding.
2. Require an organization owner or administrator to make or change the choice.
3. Default participation to off and present clear, versioned consent language.
4. Connect the choice to `benchmark_participation_settings` through an
   authenticated server route; never expose service-role credentials to the
   browser.
5. Allow withdrawal from Settings and preserve the consent audit history.
6. Verify that opted-out organizations neither contribute to nor receive
   collective benchmarks.
7. Test the 10-studio/3-organization suppression rule and cross-tenant isolation.

## Deployment Notes

Railway deploys the collector from `playwright/`:

- Railway root directory: `playwright`
- Dockerfile: `playwright/Dockerfile`
- Entry point: `node server.js`
- Production configuration comes from Railway environment variables
- Local `.env` files must remain uncommitted and excluded from images

Changing this deployment shape requires an explicit migration plan.

## Known Repository Hygiene Work

- A root `node_modules/` directory is currently tracked in Git. It should be removed in a separate, reviewed cleanup and protected by a root `.gitignore`.
- Historical documents live under `docs/archive/` and must not be treated as current guidance.
- Versioned and duplicate root documentation should be consolidated gradually around the canonical files named in `AGENTS.md`.
- Generated `.next/` files, including validators and route types, must never be edited or committed.

## Definition of Done for a New Integration

An integration is not production until all applicable stages are complete and validated:

1. Secure authentication
2. Repeatable source collection
3. Structured response contract
4. Express route or direct API workflow
5. n8n validation/transformation/retry handling
6. Configuration-driven studio mapping
7. Supabase storage and idempotent loading
8. Reporting view or documented consumer contract
9. Production deployment and operational validation
10. Updated status, integration, schema, and changelog documentation

## Next Handoff

The next session should begin by reading `AGENTS.md`, this file, and the relevant architecture document. Confirm the active Git branch and inspect recent commits before selecting work. The preferred next product task is completing the marketing reporting experience rather than adding another infrastructure pattern.

## PTS Multi-Account Migration Checkpoint

Phase 3 completed on August 9, 2026. Workflows 12B, 13B, 06B, 07B, and 05B
exist in n8n as unpublished multi-account shadows. Each accepts one validated
account job from workflow 15, passes `accountId` to the collector, retains the
configured studio targets, has its inherited schedule disabled, and has its
final warehouse writer disabled. Production workflows 05, 06, 07, 12, and 13
remain unchanged.

Do not execute or publish the shadows until Phase 4 begins with current workflow
exports and a point-in-time warehouse baseline. Phase 4 owns collector parity
tests, per-account audit persistence, retry behavior, and controlled cutover.

Phase 4 began August 9, 2026. Production workflow exports and warehouse counts
were captured, and unpublished workflow 16 was created as a manual single-
account parity runner. After approval, matching protected broker tokens were
verified on the dashboard and collector, the missing broker URL was added to
the collector, and Railway redeployed successfully. PTS credentials remain in
Supabase Vault; n8n receives only account IDs and studio mappings.

With every shadow writer disabled, 05B Daily Sales, 06B Product Sales, and 07B
Class Sales passed sequential parity collection. 13B Reservations also passed
with four transformed items. 12B Upcoming Classes exposed a bounded-workload
issue: its 90-day, four-studio request exceeded the Railway/PTS service window.
It was revised to emit one work item per configured studio and process one HTTP
request per batch with a two-second interval. The write-disabled rerun preserved
the full 90-day horizon, returned all four studio results, and completed in 2m
48s.

The dispatcher and five shadow definitions are now published in n8n for durable
versioning. Their inherited schedules and warehouse writers remain deactivated,
so production workflows and warehouse loading are still unchanged. Phase 5 is
the controlled reliability and cutover phase.

The August 9 Upcoming Classes reconciliation found 669 shadow rows versus 670
legacy rows. All shadow keys matched legacy; the sole legacy-only record was a
same-day St. Matthews class no longer returned six hours later. Migration
`20260809180000` is deployed and adds service-role-only, privacy-safe PTS run
audit fields and start/finish RPCs to `integration_runs`. The RPC contract was
validated in a rolled-back transaction with zero retained test rows. Shadow
workflow instrumentation is the next gate.

Migration `20260809190000` is deployed and adds unique PTS execution references
plus a service-role-only completion RPC for shared success/error handlers.
Published trigger-only n8n workflows 17 and 18 now provide the reusable audit
RPC caller and sanitized error handler. Neither has a schedule or access to PTS
credentials. Unpublished workflows 19 and 20 wrap and manually validate the
unchanged, write-disabled 05B shadow. The first audited run succeeded in 51.9
seconds and persisted a completed, privacy-safe four-studio audit record for
August 8 without changing business tables.

The controlled 05B post-start failure gate is now complete. Manual execution
`103469` intentionally failed after audit creation and was closed through the
same sanitizer and protected RPC used by workflow 18. Supabase stores only
status `failed`, zero rows, and category `validation`; no raw error or secret
was persisted. Because n8n only invokes Error Trigger workflows automatically
for production-mode executions, automatic handler invocation remains a
supervised cutover check. No production schedule or business writer changed.

The user approved the 05B production cutover on August 9. A supervised audited
write (`103479`) upserted August 8 without changing any warehouse count or
total: four studios, $6,797.34 gross sales, $5,840.35 net sales, 161 seats, 19
class-detail rows, and 183 non-class rows. The Operations reporting view matches
those values. Legacy workflow 05 is preserved with its daily 8:00 AM schedule
deactivated; 05B now has its writer and matching daily 8:00 AM schedule active.
The user subsequently approved a same-day cutover of the remaining validated
PTS feeds so their first scheduled executions can be tested together on August
10. Account-aware supervised writes succeeded for 06B Product Sales (36.546s),
07B Class Sales (2m 19.392s), 13B Reservations (23.55s), and 12B Upcoming
Classes (2m 35.291s). Legacy workflows 06, 07, 13, and 12 remain published but
unscheduled for rollback. Replacement schedules match the live production
times: Product Sales and Class Sales at 8:00 AM and 10:30 AM, Reservations at
6:00 AM, and Upcoming Classes at 7:30 AM. The complete scheduled-run
observation and downstream reconciliation remain due August 10.

An August 9 manual preflight then found a trigger-routing defect in the
replacement definitions: local manual and schedule starts bypassed workflow 15
and therefore lacked the required account and studio context. The failure
occurred before collection or warehouse writes. Workflows 05B, 06B, 07B, 13B,
and 12B were corrected and republished so every local start calls the
multi-account dispatcher first; externally dispatched starts retain their
existing account-job path. Supervised post-fix runs of all five workflows
completed successfully. The August 10 scheduled-run observation remains the
production continuity gate.

Phase 6 operational validation started August 9. It owns the first complete
scheduled-run reconciliation, automatic audit verification, downstream
dashboard checks, and the new-studio tenant-isolation test. The exact run order
and rollback gates are documented in
`docs/02_development/pts_multi_account_migration_phase6.md`.

The August 10 first scheduled-run gate exposed Run-button navigation waits and
same-account Chromium concurrency. The tested collector patch is now deployed:
Run clicks are non-blocking and browser-based PTS work serializes per opaque
account ID. Controlled recovery left Daily Sales current and successfully
loaded August 9 Product Sales (80 rows) and Class Sales (11 reporting rows;
149 upsert responses). At 9:57 AM EDT, SASHA showed every PTS feed current with
all four studios represented. The next gate is automatic scheduled-run and
audit validation without manual recovery.

An authenticated SASHA Data Upload Status page is deployed at
`/data-status`. It reads the tenant-scoped warehouse tables through the server
service layer and shows each PTS feed's latest business date, expected date,
last receipt time, latest-date row count, and authorized-studio coverage. The
page is linked from the main dashboard and Settings navigation. It deliberately
labels coverage as studios represented by stored rows because a valid zero-row
product or reservation slice cannot yet be distinguished from a missing slice
without the per-studio ingestion manifest planned for a later reliability
phase. The page passed targeted lint and the production Next.js build.
Production validation correctly identified two overdue feeds before recovery
and reported all feeds current after their warehouse writes.

## Receipt OAuth public information — November 7, 2026
Prepared static receipt-only app, privacy and use-information pages at /receipt-automation, /privacy and /terms beneath that path. No mailbox, credential, receipt-data or QBO calls occur in these routes. Local HTTP contract test passes; production deployment and Google Production transition are not yet verified. Rollout uses the existing collector without changing deployment configuration; rollback removes only the static router mount and files. New studio inbox authorization and end-to-end processing remain unverified.



## November 14, 2026: shared overnight seating discovery repair (local only)

Confirmed a Gilbert overnight private-party calendar entry is drawn on two dates and the deployed collector rejects the repeated class ID, aborting discovery for the entire studio. A narrow shared collector repair groups segments and verifies the actual date plus overnight times on the class detail page. Twenty focused helper and browser-backed regression tests pass, including all four studio codes, empty/unchanged input, wrong dates, and boundary continuations. No chart-writing logic, source event, schema, credentials, or staff seating is changed. Rollout and rollback are documented in `automation/seating-charts/OVERNIGHT_DISCOVERY_REPAIR_20261114.md`. Remote publication was denied before execution pending explicit repository/publication approval. Production deployment and recovery verification remain pending.
