/**
 * Bookable hours, mirroring Kaustubh's Google appointment schedule ("Meeting with KB"):
 * weekdays, 30-minute calls starting 5:00–11:00 pm India time. Google has no API for appointment-schedule
 * settings, so if the hours change there, change them here too.
 */
export const SCHEDULE = {
  // ponytail: fixed offset works because India has no daylight saving; use a tz library if the schedule moves to a DST zone.
  utcOffsetMinutes: 330,
  weekdays: [1, 2, 3, 4, 5], // Mon–Fri
  startMinutes: 17 * 60, // first call 5:00 pm
  endMinutes: 23 * 60 + 30, // last call 11:00–11:30 pm
  slotMinutes: 30,
  daysAhead: 14,
  minNoticeMinutes: 60,
};

const MIN = 60_000;

/** Every slot start (ISO, UTC) in the schedule from now through daysAhead, ignoring the calendar. */
export function slotGrid(now = new Date()): string[] {
  const { utcOffsetMinutes: off, weekdays, startMinutes, endMinutes, slotMinutes, daysAhead, minNoticeMinutes } = SCHEDULE;
  const earliest = now.getTime() + minNoticeMinutes * MIN;
  const local = new Date(now.getTime() + off * MIN); // UTC getters on this read the schedule's wall clock
  const slots: string[] = [];
  for (let d = 0; d < daysAhead; d++) {
    const day = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + d));
    if (!weekdays.includes(day.getUTCDay())) continue;
    for (let m = startMinutes; m + slotMinutes <= endMinutes; m += slotMinutes) {
      const start = day.getTime() + (m - off) * MIN;
      if (start >= earliest) slots.push(new Date(start).toISOString());
    }
  }
  return slots;
}

export const slotEnd = (start: string) => new Date(new Date(start).getTime() + SCHEDULE.slotMinutes * MIN).toISOString();

/** True when the slot starting at `start` overlaps none of the busy intervals. */
export function isFree(start: string, busy: { start: string; end: string }[]) {
  const s = new Date(start).getTime();
  const e = s + SCHEDULE.slotMinutes * MIN;
  return busy.every((b) => new Date(b.end).getTime() <= s || new Date(b.start).getTime() >= e);
}
