const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_GESTATION_DAYS = 42 * 7;

function atMidnight(value) {
  if (value instanceof Date) {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }
  const parts = String(value || '')
    .split('-')
    .map(Number);
  if (parts.length !== 3 || parts.some((part) => Number.isNaN(part))) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function formatDate(value) {
  const date = atMidnight(value);
  if (!date || Number.isNaN(date.getTime())) return '';
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function addDays(value, days) {
  const date = atMidnight(value);
  if (!date) return '';
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

export function getToday() {
  return formatDate(new Date());
}

function getDayDifference(from, to) {
  return Math.round((atMidnight(to).getTime() - atMidnight(from).getTime()) / DAY_MS);
}

export function getPregnancyProgress(profile, today = getToday()) {
  if (!profile || !profile.date || !profile.basis) return null;

  const lmpDate = profile.basis === 'lmp' ? profile.date : addDays(profile.date, -280);
  const dueDate = profile.basis === 'due' ? profile.date : addDays(profile.date, 280);
  const elapsedDays = getDayDifference(lmpDate, today);
  const isFuture = elapsedDays < 0;
  const weeks = Math.floor(Math.max(elapsedDays, 0) / 7);
  const days = Math.max(elapsedDays, 0) % 7;
  const isPastRange = elapsedDays > MAX_GESTATION_DAYS;
  const contentWeek = Math.min(40, Math.max(4, weeks));

  return {
    lmpDate,
    dueDate,
    today,
    elapsedDays,
    gestationDays: elapsedDays + 1,
    weeks,
    days,
    contentWeek,
    daysUntilDue: getDayDifference(today, dueDate),
    isFuture,
    isPastRange,
    hasWeeklyContent: !isFuture && !isPastRange && weeks >= 4 && weeks <= 40,
    status: isFuture ? 'future' : isPastRange ? 'past-range' : weeks < 4 ? 'early' : 'active',
  };
}

export function getDatePreview(basis, date) {
  return getPregnancyProgress({ basis, date });
}
