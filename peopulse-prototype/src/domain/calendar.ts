import { addDays, daysBetween, IsoDate, isWeekend, isoWeek, mondayOf } from './dates';

/** Jours fériés posés d'avance, verrouillés, jamais facturés. */
export const HOLIDAYS: IsoDate[] = ['2026-12-25', '2027-01-01'];

export const isHoliday = (d: IsoDate) => HOLIDAYS.includes(d);

/** Jour ouvré : du lundi au vendredi, hors férié. */
export const isWorkingDay = (d: IsoDate) => !isWeekend(d) && !isHoliday(d);

export interface WeekRef {
  week: number;
  monday: IsoDate;
  sunday: IsoDate;
  days: IsoDate[];
}

export function weekOf(d: IsoDate): WeekRef {
  const monday = mondayOf(d);
  const sunday = addDays(monday, 6);
  return { week: isoWeek(d).week, monday, sunday, days: daysBetween(monday, sunday) };
}

/** Les semaines du relevé de fin d'année : S50 à S53. */
export const RELEVE_WEEKS: WeekRef[] = ['2026-12-07', '2026-12-14', '2026-12-21', '2026-12-28'].map(weekOf);

export const findWeek = (n: number) => RELEVE_WEEKS.find((w) => w.week === n)!;
