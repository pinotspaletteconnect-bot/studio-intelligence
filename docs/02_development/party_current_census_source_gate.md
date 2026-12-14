# Current census source gate — December14 follow-up

No deployment, source-booking edit, warehouse write or workflow execution/edit.
Historical2025 evidence is not needed for a prospective current capture, and is
still insufficient for YoY.

Authenticated read-only source comparison completed:
- `/Class/GetCalendarData`, all rooms/no creator filter, bounded Dec14–Jan15,
  two full responses per location. Minimized identities/date/type-marker/lead-link
  sets matched on both reads. Arrays are unpaged, not a legacy paginated grid.
- Full calendar row counts STM63/SN103/GIL102/JEF53,321 total.
- Two narrower windows per location union exactly to each full response. Counts
  were33+32→63,52+54→103,53+52→102,26+29→53. Boundary overlap was identical and
  deduplicated by explicit classID; no rows were summed twice.
- Explicit `calevent-privateparty` marker yielded29 candidate classes dated
  Dec15–Jan13. Every candidate had exactly one explicit `/Lead/Edit/ID` link.
- `/Lead/ManagementModal?leadId=ID` read twice for every candidate, with matching
  source location/event date and stable stage/disposition:23 Manage Party,
  four Date Requested, one Date Approved, one Inquiry. All29 dispositions Active.
- Two settled Manage Party lists per location had exact matching in-window lead
  sets: STM5/SN3/GIL11/JEF4. The six unconfirmed candidates are excluded.
  Source location selection can precede async board readiness: an early stale
  read was discarded rather than accepted. Only settled reads enter this proof.
- Class Edit first pass covered all29: explicit DeletedDate fields were blank.
  Twenty-eight types Private Party; Gilbert952990 is Mobile Party and is a
  confirmed private booking. Do not conflate this with a generic Mobile Event.
  Class Edit ConfirmationDate is under Assigned Staff, not party confirmation.
- Browser use stopped during the second class-state pass. It is incomplete and
  is not evidence of stable deletion/type state across both passes.

`playwright/scripts/pts/currentPartyCensus.cjs` is the local missing current-source
producer candidate. It uses existing account-isolated PtsHttpSession, current
Manage Party and bounded calendar/partition controls, minimized explicit lead
details, two-read identity/state/date reconciliation, strict four-target org1/
account1 input, and restores the original source view in finally. No route,
writer, credentials file, schedule or deployed job is added. Twelve producer
fixtures pass, including actual producer→adapter entry point, explicit zero,
deduplication, inquiries/holds, conflict, scope, truncation and source failure.

It is NOT rollout-ready: explicit Class Edit type/deletion validation still needs
integration into both producer passes and fixture tests, followed by a completed
authenticated no-write invocation of that exact producer. The browser comparison
above proves its source inputs/sets, not execution through the hosted Vault path.
Do not equate current Active totals with complete cancellation history. Unknown
non-Active booked states fail closed. Creator origin remains unattributed unless
an explicit positive automation audit exists; absence never means staff. Both
creator flows must be enumerated without a creator filter, with unlinked private
classes blocking completeness rather than disappearing.

Published n8n OHS6DmE8B6o4rNZF was inspected without executing or editing it:
Fetch complete source snapshots is HTTP Request4.2, GET existing collector job
result, Header Auth credential reference, timeout60000, no added full-response
option. RetryOnFail is enabled,2tries/1000ms, Stop Workflow. Collector itself
returns `{body:{...}}`; this is not n8n's full-response wrapper. Those GET retries
must not be copied to a capture writer. Actual DB credential role/JWT/gateway
version and the proposed capture acknowledgment remain unverified; credentials
were not opened or retrieved.

A useful read-only current-only release can be split: date-bound the existing
current reporting pipeline by each studio's timezone, deduplicate explicit class
IDs, show last source refresh and known/undated coverage, and label it Current
reported bookings. Show the positive reconciled5/3/11/4 with its freshness, not
as a historical snapshot or a complete zero census. This requires no snapshot
migration/job, but still needs isolated service/API/render tests and release
review; it has not been deployed or implemented as a fallback in this patch.

First durable capture needs completed class-state checks and exact producer
no-write verification, independent review and separately cleared collector
entry-point/ingestion/migration rollout. It does not need reconstructed2025 data.
