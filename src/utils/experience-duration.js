/**
 * Parse a YYYY-MM or YYYY-MM-DD date string into calendar year and 1-based month
 * without UTC midnight timezone shift.
 */
function parseYearMonth(dateStr) {
  if (!dateStr) return null;

  const match = /^(\d{4})-(\d{2})/.exec(String(dateStr).trim());
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    if (month >= 1 && month <= 12) {
      return { year, month };
    }
  }

  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return null;
  return { year: parsed.getFullYear(), month: parsed.getMonth() + 1 };
}

function getCurrentYearMonth(now = new Date()) {
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

function toMonthIndex({ year, month }) {
  return year * 12 + (month - 1);
}

/**
 * Formats an integer month count in LinkedIn style: e.g. "6 mos", "1 yr 3 mos", "2 yrs".
 */
export function formatDurationMonths(totalMonths) {
  if (!Number.isFinite(totalMonths) || totalMonths <= 0) {
    return '< 1 mo';
  }

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  const parts = [];
  if (years > 0) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
  if (months > 0) parts.push(`${months} mo${months > 1 ? 's' : ''}`);

  return parts.join(' ') || '< 1 mo';
}

/**
 * Calculates LinkedIn-style inclusive month duration between startStr and endStr (or now).
 */
export function calcDuration(startStr, endStr, now = new Date()) {
  const start = parseYearMonth(startStr);
  const end = endStr ? parseYearMonth(endStr) : getCurrentYearMonth(now);
  if (!start || !end) return '';

  const totalMonths = toMonthIndex(end) - toMonthIndex(start) + 1;
  return formatDurationMonths(totalMonths);
}

/**
 * Calculates total career duration across roles by merging overlapping or contiguous
 * calendar months so shared transition months (e.g. ending and starting in the same month)
 * are counted once.
 */
export function calcTotalExperience(items, now = new Date()) {
  const intervals = items
    .map(({ startDate, endDate }) => {
      const start = parseYearMonth(startDate);
      const end = endDate ? parseYearMonth(endDate) : getCurrentYearMonth(now);
      if (!start || !end) return null;

      const startIdx = toMonthIndex(start);
      const endIdx = toMonthIndex(end);
      return endIdx >= startIdx ? [startIdx, endIdx] : null;
    })
    .filter(Boolean)
    .sort((a, b) => a[0] - b[0]);

  if (intervals.length === 0) {
    return formatDurationMonths(0);
  }

  let totalMonths = 0;
  let [curStart, curEnd] = intervals[0];

  for (let i = 1; i < intervals.length; i++) {
    const [nextStart, nextEnd] = intervals[i];
    if (nextStart <= curEnd + 1) {
      curEnd = Math.max(curEnd, nextEnd);
    } else {
      totalMonths += curEnd - curStart + 1;
      curStart = nextStart;
      curEnd = nextEnd;
    }
  }

  totalMonths += curEnd - curStart + 1;
  return formatDurationMonths(totalMonths);
}
