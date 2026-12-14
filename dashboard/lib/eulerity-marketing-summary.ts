type Value = number | string | null | undefined
type Row = { [field: string]: Value }

// A partial period must not pair partial costs with full-period delivery.
function completeSum(rows: Row[], field: string): number | null {
  if (!rows.length) return null
  let sum = 0
  for (const row of rows) {
    const value = row[field]
    if (value == null || value === "" || !Number.isFinite(Number(value))) return null
    sum += Number(value)
  }
  return sum
}

export function summarizeEulerityMarketing(rows: Row[]) {
  const spend = completeSum(rows, "spend_total")
  const impressions = completeSum(rows, "impressions_total") ?? 0
  const clicks = completeSum(rows, "clicks_total") ?? 0
  const totals = {
    spend, impressions, clicks,
    ctr: impressions ? clicks / impressions * 100 : 0,
    cpc: spend !== null && clicks > 0 ? spend / clicks : null,
    cpm: spend !== null && impressions > 0 ? spend / impressions * 1000 : null,
  }
  const channels = (["social", "search", "display", "video", "other"] as const).map(key => {
    const cost = completeSum(rows, `spend_${key}`)
    const impressions = completeSum(rows, `impressions_${key}`) ?? 0
    const clicks = completeSum(rows, `clicks_${key}`) ?? 0
    return {
      key, name: key[0].toUpperCase() + key.slice(1), spend: cost,
      spendShare: cost !== null && spend !== null && spend > 0 ? cost / spend * 100 : null,
      impressions, clicks, ctr: impressions ? clicks / impressions * 100 : 0,
      cpc: cost !== null && clicks > 0 ? cost / clicks : null,
      cpm: cost !== null && impressions > 0 ? cost / impressions * 1000 : null,
      costRows: rows.filter(row => row[`spend_${key}`] != null && row[`spend_${key}`] !== "" && Number.isFinite(Number(row[`spend_${key}`]))).length,
      rows: rows.length,
    }
  })
  return { totals, channels }
}
