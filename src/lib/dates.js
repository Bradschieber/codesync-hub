import moment from "moment";

const HAS_ZONE = /(?:[zZ]|[+-]\d{2}:?\d{2})$/;

/**
 * Entity timestamps are stored in UTC and come back without a zone suffix
 * (e.g. "2026-12-08T03:43:00"). Parse them as UTC so formatting shows the
 * viewer's own local time instead of treating the value as local.
 */
export function utcToLocalDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === "number") return new Date(value);
  const s = String(value);
  return new Date(HAS_ZONE.test(s) ? s : `${s}Z`);
}

/** Same as utcToLocalDate, returned as a moment in the viewer's local zone. */
export function toLocalTime(value) {
  const date = utcToLocalDate(value);
  return date ? moment(date) : moment.invalid();
}

/**
 * Date-only values ("2026-12-08") describe a calendar day, not an instant,
 * so they must stay on that same day in every time zone.
 */
export function calendarDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  const m = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return new Date(value);
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}