/**
 * Flexible date/time parser for broker CSV exports, which vary between
 * ISO ("2024-01-15 09:31:00"), US ("01/15/2024 9:31:00 AM"), and slash-date variants.
 * Returns an ISO string, or null if unparseable.
 */
export function parseFlexibleDate(raw: string | number | undefined | null): string | null {
  if (raw === undefined || raw === null || raw === '') return null;

  if (typeof raw === 'number') {
    // Unix timestamp, seconds or milliseconds
    const ms = raw > 1e12 ? raw : raw * 1000;
    const d = new Date(ms);
    return isNaN(d.getTime()) ? null : d.toISOString();
  }

  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Pure numeric string -> treat as timestamp
  if (/^\d{10,13}$/.test(trimmed)) {
    return parseFlexibleDate(Number(trimmed));
  }

  // Native parser handles ISO 8601 and most "MM/DD/YYYY HH:mm:ss" / "MM/DD/YYYY, HH:mm:ss AM/PM" forms
  const native = new Date(trimmed);
  if (!isNaN(native.getTime())) {
    return native.toISOString();
  }

  // "YYYY-MM-DD HH:mm:ss" (space instead of T)
  const isoSpace = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/
  );
  if (isoSpace) {
    const [, y, mo, d, h, mi, s] = isoSpace;
    const dt = new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi), Number(s ?? 0));
    if (!isNaN(dt.getTime())) return dt.toISOString();
  }

  // "MM/DD/YYYY HH:mm[:ss] [AM|PM]"
  const usSlash = trimmed.match(
    /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})[, ]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM|am|pm)?$/
  );
  if (usSlash) {
    let [, mo, d, y, h, mi, s, ampm] = usSlash;
    let year = Number(y);
    if (year < 100) year += 2000;
    let hour = Number(h);
    if (ampm) {
      const isPm = ampm.toLowerCase() === 'pm';
      if (isPm && hour < 12) hour += 12;
      if (!isPm && hour === 12) hour = 0;
    }
    const dt = new Date(year, Number(mo) - 1, Number(d), hour, Number(mi), Number(s ?? 0));
    if (!isNaN(dt.getTime())) return dt.toISOString();
  }

  // Date only, no time
  const dateOnly = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnly) {
    const [, y, mo, d] = dateOnly;
    const dt = new Date(Number(y), Number(mo) - 1, Number(d));
    if (!isNaN(dt.getTime())) return dt.toISOString();
  }

  return null;
}
