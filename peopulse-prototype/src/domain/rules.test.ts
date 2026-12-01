import { describe, expect, it } from 'vitest';
import { findWeek, RELEVE_WEEKS } from './calendar';
import { isoWeek } from './dates';
import { ABSENCE_LEA, FRAIS_LYON, releveFor } from './data';
import {
  canSend, dayInfo, formatDays, formatEuros, holidaysIn, isAboveCeiling, monthTotals, parseEuros,
  returnDate, reviewWeek, splitAbsence, totalAbsence, weekSummary,
} from './rules';

describe('calendrier', () => {
  it('numérote les semaines ISO de S50 à S53', () => {
    expect(RELEVE_WEEKS.map((w) => w.week)).toEqual([50, 51, 52, 53]);
    expect(isoWeek('2027-01-03').week).toBe(53);
    expect(isoWeek('2027-01-04').week).toBe(1);
  });
});

describe("répartition de l'absence", () => {
  const lines = splitAbsence(ABSENCE_LEA);

  it('répartit en 4 lignes : S51 ½ j, S52 4 j, S53 décembre 4 j, S53 janvier 0 j', () => {
    expect(lines.map((l) => [l.week, l.month, l.days])).toEqual([
      [51, '2026-12', 0.5],
      [52, '2026-12', 4],
      [53, '2026-12', 4],
      [53, '2027-01', 0],
    ]);
  });

  it('coupe la S53 entre la facture de décembre et celle de janvier', () => {
    const s53 = lines.filter((l) => l.week === 53);
    expect(s53.map((l) => l.invoice)).toEqual(['facture décembre', 'facture janvier']);
    expect(s53[1].label).toBe('Semaine 53, côté janvier');
    expect(s53[1].detail).toBe('Vendredi 1er férié, puis week-end');
  });

  it('décrit chaque ligne comme la maquette', () => {
    expect(lines[0].detail).toBe('Vendredi 18 après-midi');
    expect(lines[1].detail).toBe('du lun 21 au jeu 24 · férié le 25');
    expect(lines[2].detail).toBe('Du lundi 28 au jeudi 31');
  });

  it('totalise 8,5 jours non facturés, fériés exclus', () => {
    expect(totalAbsence(ABSENCE_LEA)).toBe(8.5);
    expect(holidaysIn(ABSENCE_LEA)).toEqual(['2026-12-25', '2027-01-01']);
  });

  it('calcule la date de retour : lundi 4 janvier', () => {
    expect(returnDate(ABSENCE_LEA)).toBe('2027-01-04');
  });

  it('recalcule si l\'absence commence le matin', () => {
    expect(totalAbsence({ ...ABSENCE_LEA, fromHalf: 'matin' })).toBe(9);
  });

  it('ne compte jamais un férié comme absence', () => {
    const r = releveFor('maquette');
    expect(dayInfo(r, '2026-12-25')).toMatchObject({ status: 'ferie', billed: 0, absent: 0 });
    expect(dayInfo(r, '2027-01-01')).toMatchObject({ status: 'ferie', billed: 0, absent: 0 });
  });
});

describe('totaux', () => {
  const r = releveFor('maquette');

  it('décembre : 22 jours ouvrés, 13,5 j facturés, 8,5 j d\'absence, 1 férié, 187 € refacturés', () => {
    const t = monthTotals(r, '2026-12');
    expect(t.workingDays).toBe(22);
    expect(t.billed).toBe(13.5);
    expect(t.absent).toBe(8.5);
    expect(t.holidays).toBe(1);
    expect(t.fraisRefactures).toBe(18700);
    expect(t.billed + t.absent).toBe(t.workingDays);
  });

  it('S51 : 4,5 j facturés et ½ j d\'absence', () => {
    const s = weekSummary(r, findWeek(51));
    expect(s.billed).toBe(4.5);
    expect(s.absent).toBe(0.5);
    expect(s.frais).toBe(18700);
    expect(s.days[4].status).toBe('demi');
  });

  it('janvier : le 1er est férié, rien à facturer avant le retour', () => {
    const t = monthTotals(r, '2027-01');
    expect(t.holidays).toBe(1);
    expect(weekSummary(r, findWeek(53)).absent).toBe(4);
  });
});

describe('blocages et alertes', () => {
  it('la maquette peut partir : rien ne bloque, la demi-journée est à vérifier', () => {
    const r = releveFor('maquette');
    const rev = reviewWeek(r, findWeek(51));
    expect(rev.blocking).toHaveLength(0);
    expect(rev.toCheck.map((i) => i.id)).toEqual(['demi-2026-12-18']);
    expect(rev.toCheck[0].auto).toBe(true);
    expect(canSend(r, findWeek(51))).toBe(true);
  });

  it('bloque un jour ouvré sans statut', () => {
    const r = releveFor('vierge');
    const rev = reviewWeek(r, findWeek(51));
    expect(rev.blocking.map((i) => i.id)).toEqual(['vide-2026-12-18']);
    expect(canSend(r, findWeek(51))).toBe(false);
  });

  it('bloque un frais sans justificatif', () => {
    const r = releveFor('maquette');
    r.frais[1].file = undefined;
    expect(reviewWeek(r, findWeek(51)).blocking.map((i) => i.id)).toEqual(['justif-hotel']);
    expect(canSend(r, findWeek(51))).toBe(false);
  });

  it('prévient au-dessus du plafond, sans bloquer, avec un motif', () => {
    const r = releveFor('maquette');
    r.frais[1] = { ...r.frais[1], amount: 14200, motif: 'Seul hôtel libre près du client.' };
    expect(isAboveCeiling(r.frais[1])).toBe(true);
    const rev = reviewWeek(r, findWeek(51));
    expect(rev.blocking).toHaveLength(0);
    expect(rev.toCheck.some((i) => i.id === 'plafond-hotel')).toBe(true);
  });

  it('120 € pile ne dépasse pas le plafond', () => {
    expect(isAboveCeiling({ type: 'hotel', amount: 12000 })).toBe(false);
    expect(isAboveCeiling({ type: 'transport', amount: 50000 })).toBe(false);
  });

  it('bloque un frais au-dessus du plafond sans motif', () => {
    const r = releveFor('maquette');
    r.frais[1] = { ...r.frais[1], amount: 14200 };
    expect(reviewWeek(r, findWeek(51)).blocking.map((i) => i.id)).toEqual(['motif-hotel']);
  });

  it('la relecture repère un frais un jour d\'absence et un hôtel sans déplacement', () => {
    const r = releveFor('maquette');
    r.frais = [{ ...FRAIS_LYON[1], id: 'h2', date: '2026-12-22' }];
    const rev = reviewWeek(r, findWeek(52));
    expect(rev.toCheck.filter((i) => i.auto).map((i) => i.id)).toEqual(['frais-absence-h2', 'hotel-seul-h2']);
  });
});

describe('formats', () => {
  it('écrit les jours et les euros à la française', () => {
    expect(formatDays(0.5)).toBe('½ j');
    expect(formatDays(13.5)).toBe('13,5 j');
    expect(formatEuros(18700)).toBe('187,00 €');
    expect(formatEuros(12000, false)).toBe('120 €');
  });

  it('lit un montant saisi', () => {
    expect(parseEuros('142,00 €')).toBe(14200);
    expect(parseEuros('98')).toBe(9800);
    expect(parseEuros('abc')).toBeNull();
    expect(parseEuros('')).toBeNull();
  });
});
