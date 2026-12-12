const DEFAULT_CLINIC_TIME_ZONE = 'Africa/Cairo';

function partsAt(date, timeZone = DEFAULT_CLINIC_TIME_ZONE) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  return Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, Number(part.value)]));
}

// Convert a clinic wall-clock date/time to an absolute instant, accounting for DST.
function clinicTimeToUtc(date, time, timeZone = DEFAULT_CLINIC_TIME_ZONE) {
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  const target = Date.UTC(year, month - 1, day, hour, minute, 0);
  let candidate = target;
  for (let i = 0; i < 3; i += 1) {
    const p = partsAt(new Date(candidate), timeZone);
    const represented = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    const delta = target - represented;
    candidate += delta;
    if (delta === 0) break;
  }
  return new Date(candidate);
}

function clinicDateParts(date, timeZone = DEFAULT_CLINIC_TIME_ZONE) {
  return partsAt(date, timeZone);
}

module.exports = { DEFAULT_CLINIC_TIME_ZONE, clinicTimeToUtc, clinicDateParts };
