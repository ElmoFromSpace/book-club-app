// Dates for the meetings page. Everything is in the viewer's own time zone.

export const HOUR = 60 * 60 * 1000

// Midnight on the Monday of the week `date` is in.
// getDay() is 0 for Sunday, so (day + 6) % 7 is "days since Monday".
export function mondayOf(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() + 6) % 7))
}

// Going through the calendar (not adding 24 hours) keeps this right when the clocks change.
export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

export function cellTime(monday: Date, day: number, hour: number): Date {
  return new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + day, hour)
}

export function hourLabel(hour: number): string {
  return new Date(2000, 0, 1, hour).toLocaleTimeString(undefined, { hour: 'numeric' }).toLowerCase()
}
