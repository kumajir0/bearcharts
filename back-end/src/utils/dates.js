// Every date in BearCharts is a UTC calendar day written as 'YYYY-MM-DD'.
// These strings sort correctly and cannot shift with time zones.

const DAY_MS = 86_400_000;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function toMs(date) {
  return Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10));
}

function fromMs(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

function isValidDate(date) {
  return typeof date === 'string' && DATE_RE.test(date) && fromMs(toMs(date)) === date;
}

function addDays(date, n) {
  return fromMs(toMs(date) + n * DAY_MS);
}

function daysBetween(from, to) {
  return Math.round((toMs(to) - toMs(from)) / DAY_MS);
}

function daysInMonth(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

// The same day of the month, k months after `date`, or the last day of a
// shorter month. Always counted from the original date: Jan 31 -> Feb 28 -> Mar 31.
function addMonthsClamped(date, k) {
  const year = +date.slice(0, 4);
  const month = +date.slice(5, 7) - 1 + k;
  const day = +date.slice(8, 10);
  const y = year + Math.floor(month / 12);
  const m = ((month % 12) + 12) % 12;
  const d = Math.min(day, daysInMonth(y, m));
  return fromMs(Date.UTC(y, m, d));
}

function todayUTC(now = Date.now()) {
  return fromMs(now);
}

module.exports = { DAY_MS, toMs, fromMs, isValidDate, addDays, daysBetween, addMonthsClamped, todayUTC };
