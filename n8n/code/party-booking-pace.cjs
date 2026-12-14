'use strict';
const { createHash } = require('node:crypto');
const date = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(value).toISOString().slice(0,10) === value;
/** Source contract, not a writer. The current legacy lead export is deliberately rejected. */
function preparePaceCapture(input, target, now = new Date()) {
  if (!Number.isSafeInteger(target.studio_id) || !Number.isSafeInteger(target.account_id) ||
      !target.timezone || !target.pts_location_id || input?.protocol !== 'pts-confirmed-census-v1' ||
      input.studio_id !== target.studio_id || input.account_id !== target.account_id ||
      String(input.location_id) !== String(target.pts_location_id) || input.timezone !== target.timezone)
    throw Error('Verified census protocol and mapping required');
  if (input.coverage !== 'complete' || input.staff_coverage !== true || input.online_coverage !== true ||
      input.cancellation_state_verified !== true || input.event_dates_verified !== true || input.stable_census_verified !== true ||
      !Number.isSafeInteger(input.source_count) || !Array.isArray(input.rows) || input.rows.length !== input.source_count ||
      input.rows.length > 10000 || input.pagination_complete !== true)
    throw Error('Incomplete source census');
  const start = new Date(input.captured_at), end = new Date(input.completed_at);
  if (!Number.isFinite(start.valueOf()) || !Number.isFinite(end.valueOf()) || end < start ||
      end - start > 15*60*1000 || end > now || now - start > 30*60*1000)
    throw Error('Invalid capture interval');
  const local = instant => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:target.timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(instant).map(p=>[p.type,p.value]));
    return `${p.year}-${p.month}-${p.day}`;
  };
  const cutoff = local(start);
  if (local(end) !== cutoff) throw Error('Capture crossed local midnight');
  const offset = n => new Date(Date.parse(cutoff+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
  const ids = new Set(), parties = new Map(), states = new Map();
  for (const row of input.rows) {
    if (!row || typeof row.source_record_id !== 'string' || !row.source_record_id || ids.has(row.source_record_id) ||
        !['confirmed','inquiry','hold','cancelled'].includes(row.state)) throw Error('Ambiguous source identity or state');
    ids.add(row.source_record_id);
    if (row.source_class_id != null) {
      if (typeof row.source_class_id !== 'string' || !/^[1-9][0-9]*$/.test(row.source_class_id)) throw Error('Invalid class identity');
      if (states.has(row.source_class_id) && states.get(row.source_class_id) !== row.state) throw Error('Conflicting current party states');
      states.set(row.source_class_id,row.state);
    }
    if (row.state !== 'confirmed') continue;
    if (typeof row.source_class_id !== 'string' || !/^[1-9][0-9]*$/.test(row.source_class_id) || !date(row.event_date)) throw Error('Confirmed party identity/date missing');
    // Staff+online references to the same real party deduplicate only on the explicit class ID.
    if (parties.has(row.source_class_id) && parties.get(row.source_class_id) !== row.event_date)
      throw Error('Conflicting rescheduled event dates');
    parties.set(row.source_class_id,row.event_date);
  }
  const canonical = [...parties].sort(([a],[b])=>a.localeCompare(b)).map(([source_class_id,event_date])=>({source_class_id,event_date}));
  const selected = canonical.filter(r=>r.event_date >= offset(1) && r.event_date <= offset(30));
  return { p_studio_id: target.studio_id, p_account_id: target.account_id,
    p_captured_at: start.toISOString(), p_completed_at: end.toISOString(),
    p_source_digest: createHash('sha256').update(JSON.stringify({protocol:input.protocol,cutoff,canonical,sourceCount:input.source_count})).digest('hex'),
    p_coverage: 'complete', p_parties: selected };
}
module.exports = {preparePaceCapture};
