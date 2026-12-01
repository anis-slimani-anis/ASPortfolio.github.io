import { HOLIDAYS, isHoliday, isWorkingDay, weekOf, WeekRef } from './calendar';
import {
  addDays, capitalize, dayName, dayNumber, daysBetween, IsoDate, isWeekend, longDate,
  monthKey, monthName, weekdayShort,
} from './dates';
import { Absence, DayInfo, Frais, Releve, TypeFrais } from './model';

/* ------------------------------------------------------------------ */
/* Contrat de mission                                                  */
/* ------------------------------------------------------------------ */

export const CONTRAT = {
  client: 'Atelier Nova',
  /** Plafond hôtel lu dans le contrat de mission : 120 € la nuit. */
  plafondHotelParNuit: 12000,
};

export function plafond(type: TypeFrais): number | null {
  return type === 'hotel' ? CONTRAT.plafondHotelParNuit : null;
}

export const isAboveCeiling = (f: Pick<Frais, 'type' | 'amount'>) => {
  const p = plafond(f.type);
  return p !== null && f.amount > p;
};

/* ------------------------------------------------------------------ */
/* Jours                                                               */
/* ------------------------------------------------------------------ */

export function absenceCovers(a: Absence | null, d: IsoDate): 0 | 0.5 | 1 {
  if (!a || d < a.from || d > a.to) return 0;
  if (d === a.from && a.fromHalf === 'apres-midi') return 0.5;
  return 1;
}

export function dayInfo(r: Releve, date: IsoDate): DayInfo {
  if (isWeekend(date)) return { date, status: 'weekend', billed: 0, absent: 0 };
  if (isHoliday(date)) return { date, status: 'ferie', billed: 0, absent: 0 };
  const cover = absenceCovers(r.absence, date);
  if (cover === 1) return { date, status: 'absence', billed: 0, absent: 1 };
  // Absence qui commence l'après-midi : le matin est travaillé.
  if (cover === 0.5) return { date, status: 'demi', billed: 0.5, absent: 0.5 };
  if (r.worked.includes(date)) return { date, status: 'travaille', billed: 1, absent: 0 };
  return { date, status: 'vide', billed: 0, absent: 0 };
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/* ------------------------------------------------------------------ */
/* Semaine                                                             */
/* ------------------------------------------------------------------ */

export interface WeekSummary {
  week: number;
  days: DayInfo[];
  billed: number;
  absent: number;
  holidays: number;
  frais: number;
  emptyDays: IsoDate[];
}

export function weekSummary(r: Releve, w: WeekRef): WeekSummary {
  const days = w.days.map((d) => dayInfo(r, d));
  return {
    week: w.week,
    days,
    billed: sum(days.map((d) => d.billed)),
    absent: sum(days.map((d) => d.absent)),
    holidays: days.filter((d) => d.status === 'ferie').length,
    frais: sum(r.frais.filter((f) => f.date >= w.monday && f.date <= w.sunday).map((f) => f.amount)),
    emptyDays: days.filter((d) => d.status === 'vide').map((d) => d.date),
  };
}

export const fraisOfWeek = (r: Releve, w: WeekRef) =>
  r.frais.filter((f) => f.date >= w.monday && f.date <= w.sunday);

/* ------------------------------------------------------------------ */
/* Mois                                                                */
/* ------------------------------------------------------------------ */

export interface MonthTotals {
  month: string;
  workingDays: number;
  billed: number;
  absent: number;
  holidays: number;
  fraisRefactures: number;
  emptyDays: number;
}

export function monthTotals(r: Releve, month: string): MonthTotals {
  const first = `${month}-01`;
  const days: IsoDate[] = [];
  for (let d = first; monthKey(d) === month; d = addDays(d, 1)) days.push(d);
  const infos = days.map((d) => dayInfo(r, d));
  return {
    month,
    workingDays: days.filter(isWorkingDay).length,
    billed: sum(infos.map((i) => i.billed)),
    absent: sum(infos.map((i) => i.absent)),
    holidays: infos.filter((i) => i.status === 'ferie').length,
    fraisRefactures: sum(r.frais.filter((f) => f.refacture && monthKey(f.date) === month).map((f) => f.amount)),
    emptyDays: infos.filter((i) => i.status === 'vide').length,
  };
}

/* ------------------------------------------------------------------ */
/* Répartition d'une absence par semaine et par facture                */
/* ------------------------------------------------------------------ */

export interface RepartitionLine {
  week: number;
  month: string;
  label: string;
  detail: string;
  invoice: string; // « facture décembre »
  days: number;
}

export function splitAbsence(a: Absence): RepartitionLine[] {
  const releve: Releve = { worked: [], absence: a, frais: [] };
  const groups = new Map<string, { week: number; month: string; dates: IsoDate[] }>();
  for (const d of daysBetween(a.from, a.to)) {
    const week = weekOf(d).week;
    const key = `${week}|${monthKey(d)}`;
    if (!groups.has(key)) groups.set(key, { week, month: monthKey(d), dates: [] });
    groups.get(key)!.dates.push(d);
  }
  const list = [...groups.values()];
  return list.map((g, i) => {
    const infos = g.dates.map((d) => dayInfo(releve, d));
    const splitWeek = list.some((o, j) => j !== i && o.week === g.week);
    const isSecondPart = splitWeek && list.findIndex((o) => o.week === g.week) !== i;
    return {
      week: g.week,
      month: g.month,
      label: isSecondPart ? `Semaine ${g.week}, côté ${monthName(g.dates[0])}` : `Semaine ${g.week}`,
      detail: describeSegment(infos),
      invoice: `facture ${monthName(g.dates[0])}`,
      days: sum(infos.map((x) => x.absent)),
    };
  });
}

function describeSegment(infos: DayInfo[]): string {
  const absent = infos.filter((i) => i.status === 'absence' || i.status === 'demi');
  const feries = infos.filter((i) => i.status === 'ferie');
  const weekend = infos.some((i) => i.status === 'weekend');
  if (absent.length === 1 && absent[0].status === 'demi') {
    return `${capitalize(dayName(absent[0].date))} après-midi`;
  }
  if (absent.length === 0) {
    const parts = feries.map((f) => `${capitalize(dayName(f.date))} férié`);
    if (weekend) parts.push(parts.length ? 'puis week-end' : 'Week-end');
    return parts.join(', ') || 'Rien à compter';
  }
  const first = absent[0].date;
  const last = absent[absent.length - 1].date;
  const range = absent.length === 1
    ? capitalize(dayName(first))
    : feries.length
      ? `du ${weekdayShort(first)} ${dayNumber(first)} au ${weekdayShort(last)} ${dayNumber(last)}`
      : `Du ${dayName(first)} au ${dayName(last)}`;
  const ferieTxt = feries.map((f) => `férié le ${dayNumber(f.date)}`).join(', ');
  return ferieTxt ? `${range} · ${ferieTxt}` : range;
}

export const totalAbsence = (a: Absence) => sum(splitAbsence(a).map((l) => l.days));

export function holidaysIn(a: Absence): IsoDate[] {
  return HOLIDAYS.filter((h) => h >= a.from && h <= a.to);
}

/** Premier jour ouvré après la fin de l'absence. */
export function returnDate(a: Absence): IsoDate {
  let d = addDays(a.to, 1);
  while (!isWorkingDay(d)) d = addDays(d, 1);
  return d;
}

export function validateAbsence(a: Absence): string | null {
  if (!a.from || !a.to) return 'Choisissez les deux dates.';
  if (a.to < a.from) return 'La date de fin est avant la date de début.';
  return null;
}

/* ------------------------------------------------------------------ */
/* Relecture avant envoi                                               */
/* ------------------------------------------------------------------ */

export interface ReviewItem {
  id: string;
  title: string;
  text: string;
  /** Repéré par la relecture automatique (règles qui simulent l'IA). */
  auto?: boolean;
  /** Jour ou frais concerné, pour le bouton « Modifier ». */
  target: { kind: 'day'; date: IsoDate } | { kind: 'frais'; id: string };
}

export interface Review {
  blocking: ReviewItem[];
  toCheck: ReviewItem[];
}

export function reviewWeek(r: Releve, w: WeekRef): Review {
  const summary = weekSummary(r, w);
  const frais = fraisOfWeek(r, w);
  const blocking: ReviewItem[] = [];
  const toCheck: ReviewItem[] = [];

  // Ce qui bloque : un jour ouvré sans statut.
  for (const d of summary.emptyDays) {
    blocking.push({
      id: `vide-${d}`,
      title: `${capitalize(dayName(d))} : rien n'est rempli`,
      text: 'Dites si vous avez travaillé ou si vous étiez absente.',
      target: { kind: 'day', date: d },
    });
  }
  // Ce qui bloque : un frais sans justificatif.
  for (const f of frais) {
    if (!f.file) {
      blocking.push({
        id: `justif-${f.id}`,
        title: `Justificatif manquant : ${f.title}`,
        text: 'Ajoutez le justificatif pour pouvoir envoyer.',
        target: { kind: 'frais', id: f.id },
      });
    }
    if (isAboveCeiling(f) && !f.motif?.trim()) {
      blocking.push({
        id: `motif-${f.id}`,
        title: `Motif manquant : ${f.title}`,
        text: 'Ce frais dépasse le plafond. Dites simplement pourquoi.',
        target: { kind: 'frais', id: f.id },
      });
    }
  }

  // Ce qui prévient : un frais au-dessus du plafond (on peut envoyer).
  for (const f of frais) {
    if (isAboveCeiling(f) && f.motif?.trim()) {
      toCheck.push({
        id: `plafond-${f.id}`,
        title: `${f.title} : au-dessus du plafond`,
        text: `${formatEuros(f.amount)} pour un plafond de ${formatEuros(plafond(f.type)!)}. Motif : « ${f.motif} ».`,
        target: { kind: 'frais', id: f.id },
      });
    }
  }

  // Relecture automatique : elle pose une question, elle ne corrige jamais seule.
  for (const d of summary.days) {
    if (d.status === 'demi') {
      toCheck.push({
        id: `demi-${d.date}`,
        title: `${capitalize(dayName(d.date))} : une demi-journée`,
        text: 'Matin travaillé, après-midi absente. C\'est bien ça ?',
        auto: true,
        target: { kind: 'day', date: d.date },
      });
    }
  }
  for (const f of frais) {
    if (dayInfo(r, f.date).status === 'absence') {
      toCheck.push({
        id: `frais-absence-${f.id}`,
        title: `${f.title} : posé un jour d'absence`,
        text: `Vous étiez absente le ${longDate(f.date)}. C'est bien ça ?`,
        auto: true,
        target: { kind: 'frais', id: f.id },
      });
    }
    if (f.type === 'hotel' && !frais.some((o) => o.type === 'transport')) {
      toCheck.push({
        id: `hotel-seul-${f.id}`,
        title: `${f.title} : sans déplacement`,
        text: 'Une nuit d\'hôtel, mais aucun trajet cette semaine. C\'est bien ça ?',
        auto: true,
        target: { kind: 'frais', id: f.id },
      });
    }
  }

  return { blocking, toCheck };
}

export const canSend = (r: Releve, w: WeekRef) => reviewWeek(r, w).blocking.length === 0;

/* ------------------------------------------------------------------ */
/* Formats                                                             */
/* ------------------------------------------------------------------ */

const NBSP = ' ';

export function formatNumber(n: number): string {
  return String(Math.round(n * 10) / 10).replace('.', ',');
}

/** 0,5 → « ½ j », 13,5 → « 13,5 j » */
export function formatDays(n: number, unit = 'j'): string {
  if (n === 0.5) return `½${NBSP}${unit}`;
  return `${formatNumber(n)}${NBSP}${unit}`;
}

export function formatEuros(cents: number, decimals = true): string {
  const euros = cents / 100;
  const [int, dec] = euros.toFixed(2).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return decimals ? `${grouped},${dec}${NBSP}€` : `${grouped}${NBSP}€`;
}

/** « 142,00 », « 142 », « 142.5 € » → centimes. null si illisible. */
export function parseEuros(input: string): number | null {
  const clean = input.replace(/[€\s  ]/g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(parseFloat(clean) * 100);
}

export function fraisSubtitle(f: Frais): string {
  if (f.type === 'hotel') {
    return `Nuit du ${dayName(f.date)} · plafond ${formatEuros(CONTRAT.plafondHotelParNuit, false)}`;
  }
  return capitalize(longDate(f.date));
}

export function defaultFraisTitle(type: TypeFrais): string {
  return { transport: 'Train aller-retour Paris – Lyon', hotel: "Nuit d'hôtel · Lyon", repas: 'Repas · Lyon' }[type];
}
