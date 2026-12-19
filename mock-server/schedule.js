/* Turns a batch frequency (as sent by the portal) into dated class slots. */
const DAY = 24 * 60 * 60 * 1000;
const MAX_SLOTS = 366;

const startOfDay = (value) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
};
const endOfDay = (value) => {
  const date = new Date(value);
  date.setHours(23, 59, 59, 999);
  return date;
};
const isValidDate = (value) =>
  !!value && !Number.isNaN(new Date(value).getTime());

/** Special day covering `date` at `locationId`, if any. */
const findSpecialDay = (date, specialDays, locationId) =>
  specialDays.find(
    (day) =>
      day.status === 'active' &&
      (day.allLocations || day.locationId === locationId) &&
      date >= startOfDay(day.startDate) &&
      date <= endOfDay(day.endDate),
  );

/**
 * @param frequency   { recurring, from, to, recurringPattern }
 * @param options     { termEnd, specialDays, locationId, fallbackDuration }
 * @returns {{ slots: object[], error?: string }}
 * `repeatOn` is 1 (Sunday) to 7 (Saturday); `frequency` is 1 daily, 2 weekly.
 */
function generateSlots(frequency, options = {}) {
  const { termEnd, specialDays = [], locationId, fallbackDuration } = options;
  const pattern = frequency.recurringPattern || {};
  if (!isValidDate(frequency.from)) {
    return { slots: [], error: 'error_from_date_cannot_be_empty' };
  }
  const from = new Date(frequency.from);

  const toSlot = (start, duration) => {
    const special = findSpecialDay(start, specialDays, locationId);
    return {
      from: start.toISOString(),
      to: new Date(start.getTime() + duration).toISOString(),
      skipped: !!special,
      ...(special && {
        skipReason: {
          id: special.id,
          title: special.title,
          type: special.type,
          source: special.source,
        },
      }),
    };
  };

  if (!frequency.recurring) {
    if (!isValidDate(frequency.to) || new Date(frequency.to) <= from) {
      return { slots: [], error: 'error_batch_end_date_not_valid' };
    }
    return { slots: [toSlot(from, new Date(frequency.to) - from)] };
  }

  // Only the time of day of `pattern.to` matters: its date may be the first
  // class or the end of the recurrence, depending on the form that sent it.
  const duration =
    (isValidDate(pattern.to) &&
      (((new Date(pattern.to) - from) % DAY) + DAY) % DAY) ||
    fallbackDuration ||
    60 * 60 * 1000;

  const occurrences = Number(pattern.endAfterOccurrences) || 0;
  const termLimit = isValidDate(termEnd) ? endOfDay(termEnd) : null;
  const endLimit =
    !occurrences && isValidDate(pattern.endDate)
      ? endOfDay(pattern.endDate)
      : null;
  if (termLimit && endLimit && endLimit > termLimit) {
    return { slots: [], error: 'error_recurrence_end_date_conflict' };
  }
  const limit =
    endLimit || termLimit || new Date(from.getTime() + MAX_SLOTS * DAY);

  const every = Math.max(1, Number(pattern.repeatEvery) || 1);
  const weekly = Number(pattern.frequency) === 2;
  const repeatOn = (pattern.repeatOn || []).map(Number);
  const slots = [];
  let held = 0;

  for (let offset = 0; slots.length < MAX_SLOTS; offset += 1) {
    const start = new Date(from);
    start.setDate(start.getDate() + offset);
    if (start > limit || (occurrences && held >= occurrences)) break;

    const week = Math.floor((offset + from.getDay()) / 7);
    const matches = weekly
      ? week % every === 0 && repeatOn.includes(start.getDay() + 1)
      : offset % every === 0;
    if (matches) {
      const slot = toSlot(start, duration);
      slots.push(slot);
      if (!slot.skipped) held += 1;
    }
  }

  if (occurrences && held < occurrences) {
    return { slots: [], error: 'error_number_exceeded_occurences' };
  }
  if (!held) return { slots: [], error: 'error_recurrence_end_date_conflict' };
  return { slots };
}

module.exports = { DAY, startOfDay, endOfDay, findSpecialDay, generateSlots };
