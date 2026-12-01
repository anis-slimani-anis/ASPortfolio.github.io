import { addDays, IsoDate } from './dates';
import { isWorkingDay } from './calendar';
import { Absence, Frais, Releve } from './model';

/** Jours ouvrés pré-remplis depuis la mission : du 1er au 17 décembre. */
export function prefilledWorkedDays(): IsoDate[] {
  const out: IsoDate[] = [];
  for (let d = '2026-12-01'; d <= '2026-12-17'; d = addDays(d, 1)) if (isWorkingDay(d)) out.push(d);
  return out;
}

export const ABSENCE_LEA: Absence = { from: '2026-12-18', fromHalf: 'apres-midi', to: '2027-01-03' };

export const FRAIS_LYON: Frais[] = [
  { id: 'train', type: 'transport', date: '2026-12-16', amount: 8900, title: 'Train aller-retour Paris – Lyon', file: 'billet-train.pdf', refacture: true },
  { id: 'hotel', type: 'hotel', date: '2026-12-16', amount: 9800, title: "Nuit d'hôtel · Lyon", file: 'facture-hotel.pdf', refacture: true },
];

export type Scenario = 'maquette' | 'vierge';

export function releveFor(scenario: Scenario): Releve {
  return scenario === 'maquette'
    ? { worked: prefilledWorkedDays(), absence: { ...ABSENCE_LEA }, frais: FRAIS_LYON.map((f) => ({ ...f })) }
    : { worked: prefilledWorkedDays(), absence: null, frais: [] };
}
