import { Releve } from '../domain/model';

/** La mission du test est réussie si l'absence et les deux frais de Lyon sont justes. */
export function evaluateTask(r: Releve): boolean {
  const a = r.absence;
  const absenceOk = !!a && a.from === '2026-12-18' && a.fromHalf === 'apres-midi' && a.to === '2027-01-03';
  const lyon = (d: string) => d >= '2026-12-16' && d <= '2026-12-17';
  const train = r.frais.some((f) => f.type === 'transport' && f.amount === 8900 && !!f.file && lyon(f.date));
  const hotel = r.frais.some((f) => f.type === 'hotel' && f.amount === 9800 && !!f.file && lyon(f.date));
  return absenceOk && train && hotel;
}
