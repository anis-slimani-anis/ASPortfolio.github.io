/** Dates au format ISO « AAAA-MM-JJ », calculées en UTC pour éviter les surprises de fuseau. */
export type IsoDate = string;

export function toDate(iso: IsoDate): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function toIso(date: Date): IsoDate {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso: IsoDate, n: number): IsoDate {
  const d = toDate(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return toIso(d);
}

/** 0 = lundi … 6 = dimanche */
export function weekdayIndex(iso: IsoDate): number {
  return (toDate(iso).getUTCDay() + 6) % 7;
}

export function isWeekend(iso: IsoDate): boolean {
  return weekdayIndex(iso) >= 5;
}

export function monthKey(iso: IsoDate): string {
  return iso.slice(0, 7);
}

export function daysBetween(from: IsoDate, to: IsoDate): IsoDate[] {
  const out: IsoDate[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}

/** Numéro de semaine ISO 8601 et année ISO. */
export function isoWeek(iso: IsoDate): { year: number; week: number } {
  const d = toDate(iso);
  const thursday = addDays(iso, 3 - weekdayIndex(iso));
  const year = toDate(thursday).getUTCFullYear();
  const jan4 = `${year}-01-04`;
  const firstMonday = addDays(jan4, -weekdayIndex(jan4));
  const week = Math.floor((d.getTime() - toDate(firstMonday).getTime()) / (7 * 86400000)) + 1;
  return { year, week };
}

export function mondayOf(iso: IsoDate): IsoDate {
  return addDays(iso, -weekdayIndex(iso));
}

const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const JOURS_COURTS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

export function dayNumber(iso: IsoDate): string {
  const n = toDate(iso).getUTCDate();
  return n === 1 ? '1er' : String(n);
}

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** « Lun 14 » */
export function shortDay(iso: IsoDate): string {
  return `${JOURS_COURTS[weekdayIndex(iso)]} ${dayNumber(iso)}`;
}

/** « vendredi 18 » */
export function dayName(iso: IsoDate): string {
  return `${JOURS[weekdayIndex(iso)]} ${dayNumber(iso)}`;
}

/** « vendredi 18 décembre » */
export function longDate(iso: IsoDate): string {
  return `${dayName(iso)} ${monthName(iso)}`;
}

export function monthName(iso: IsoDate): string {
  return MOIS[toDate(iso).getUTCMonth()];
}

export function monthLabel(month: string): string {
  return capitalize(`${MOIS[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`);
}

export function weekdayShort(iso: IsoDate): string {
  return JOURS_COURTS[weekdayIndex(iso)].toLowerCase();
}
