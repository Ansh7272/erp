import moment from 'moment';

/**
 * Display times in 24-hour clock.
 * @param {Date|string|number} input - Date, ISO string, or timestamp
 * @param {{ withSeconds?: boolean }} [opts]
 * @returns {string} e.g. "14:30" or "14:30:05"
 */
export function formatTime24h(input, opts = {}) {
  if (input == null || input === '') return '';
  const m = moment(input);
  if (!m.isValid()) return '';
  return opts.withSeconds ? m.format('HH:mm:ss') : m.format('HH:mm');
}

/**
 * Time-only strings from API (e.g. "14:30:00", "14:30:00.000"),
 * or datetime strings where the clock should be shown.
 */
export function formatTimeString24h(timeStr, withSeconds = true) {
  if (timeStr == null || timeStr === '') return '';
  const s = String(timeStr).trim();
  const strictFormats = [
    'HH:mm:ss.SSS',
    'HH:mm:ss',
    'HH:mm',
    'H:mm:ss',
    'H:mm',
  ];
  let m = moment(s, strictFormats, true);
  if (!m.isValid()) {
    m = moment(s);
  }
  if (!m.isValid()) return s;
  return withSeconds ? m.format('HH:mm:ss') : m.format('HH:mm');
}

/**
 * Resolve the exact booking time from a separate TIME field,
 * falling back to the embedded time in a DATETIME field.
 * @param {string|null} timeField - e.g. "10:30:00" from DB TIME column
 * @param {string|Date|null} dateField - e.g. "2026-04-15T10:30:00.000Z" from DB DATETIME column
 * @param {boolean} [withSeconds=true]
 * @returns {string} e.g. "10:30:00" or "10:30"
 */
export function resolveBookingTime(timeField, dateField, withSeconds = true) {
  if (timeField != null && String(timeField).trim() !== '') {
    const parsed = formatTimeString24h(timeField, withSeconds);
    if (parsed) return parsed;
  }
  if (dateField != null) {
    const m = moment(dateField);
    if (m.isValid() && (m.hour() !== 0 || m.minute() !== 0 || m.second() !== 0)) {
      return withSeconds ? m.format('HH:mm:ss') : m.format('HH:mm');
    }
  }
  return '';
}

/** Current time as 24h (headers / stamps). */
export function nowLocaleTime24h() {
  return new Date().toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}
