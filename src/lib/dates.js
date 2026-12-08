import moment from "moment";

/**
 * Entity timestamps are stored in UTC and come back without a zone suffix
 * (e.g. "2026-12-08T03:43:00"). Parse them as UTC, then hand back a moment
 * in the viewer's own time zone so relative times and clocks read correctly.
 */
export function toLocalTime(value) {
  if (!value) return moment.invalid();
  return moment.utc(value).local();
}