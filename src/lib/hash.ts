/** Simple deterministic string hash (djb2) — good enough for dedupe IDs, not crypto. */
export function hashString(input: string): string {
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return (hash >>> 0).toString(36);
}

/** Stable dedupe key for a trade — same underlying trade (from CSV or elsewhere) hashes the same. */
export function tradeDedupeId(fields: {
  symbol: string;
  entryTime: string;
  exitTime: string;
  quantity: number;
  entryPrice: number;
  exitPrice: number;
}): string {
  const key = [
    fields.symbol.trim().toUpperCase(),
    fields.entryTime,
    fields.exitTime,
    fields.quantity,
    fields.entryPrice,
    fields.exitPrice,
  ].join('|');
  return hashString(key);
}
