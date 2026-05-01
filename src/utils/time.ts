export const MINUTE_IN_MS = 60 * 1000;

export function addMinutes(timestamp: number, minutes: number): number {
  return timestamp + minutes * MINUTE_IN_MS;
}

export function minutesToMs(minutes: number): number {
  return minutes * MINUTE_IN_MS;
}

export function msToWholeMinutes(milliseconds: number): number {
  return Math.floor(milliseconds / MINUTE_IN_MS);
}

export function clampNumber(
  value: number,
  minimum: number,
  maximum: number,
): number {
  return Math.min(Math.max(value, minimum), maximum);
}

export function parseTimeValueToMinutes(value: string): number {
  const [hours, minutes] = value.split(":").map(Number);

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    throw new Error(`Invalid time value: ${value}`);
  }

  return hours * 60 + minutes;
}

export function timestampForTimeValue(
  timeValue: string,
  referenceTimestamp: number,
): number {
  const referenceDate = new Date(referenceTimestamp);
  const minutesFromMidnight = parseTimeValueToMinutes(timeValue);
  const hours = Math.floor(minutesFromMidnight / 60);
  const minutes = minutesFromMidnight % 60;

  return new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
    hours,
    minutes,
    0,
    0,
  ).getTime();
}
