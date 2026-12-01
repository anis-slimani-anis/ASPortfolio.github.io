import { findWeek, RELEVE_WEEKS, WeekRef } from '../../domain/calendar';
import { dayNumber, monthName } from '../../domain/dates';
import { Releve } from '../../domain/model';
import { monthTotals, weekSummary } from '../../domain/rules';
import { Semaine } from '../../components/Semaine';
import { TotauxDuMois } from '../../components/TotauxDuMois';
import { StatutPastille } from '../../components/Pastille';
import { useApp } from '../../store/useApp';

/** « Du 14 au 20 décembre » ou « Du 28 décembre au 3 janvier » */
export function plageSemaine(w: WeekRef, court = false): string {
  const m1 = monthName(w.monday);
  const m2 = monthName(w.sunday);
  if (m1 === m2) return `Du ${dayNumber(w.monday)} au ${dayNumber(w.sunday)} ${m2}`;
  return `Du ${dayNumber(w.monday)} ${court ? m1.slice(0, 3) + '.' : m1} au ${dayNumber(w.sunday)} ${m2}`;
}

export function statutSemaine(r: Releve, n: number, sent51: boolean, confirmed: boolean): { statut: StatutPastille; libelle?: string } {
  const s = weekSummary(r, findWeek(n));
  if (n === 50) return { statut: 'valide' };
  if (n === 51) return sent51 ? { statut: 'envoye' } : { statut: 'brouillon' };
  if (confirmed && s.emptyDays.length === 0) return { statut: 'envoye' };
  if (s.emptyDays.length > 0) return { statut: 'a-completer' };
  if (s.absent > 0) return { statut: 'absence' };
  return { statut: 'brouillon' };
}

export function ColonneGauche({ actif }: { actif: number }) {
  const { releve, sent51, confirmed5253 } = useApp();
  const sous = (n: number) => {
    const w = findWeek(n);
    if (n === 50) return `${plageSemaine(w)} · ${weekSummary(releve, w).billed} j`;
    if (n === 51) return `${plageSemaine(w)} · ${sent51 ? 'envoyée' : 'à envoyer'}`;
    return plageSemaine(w);
  };
  return (
    <aside className="flex flex-col gap-8" aria-label="Mes semaines et mon mois">
      <section aria-labelledby="mes-semaines">
        <h2 id="mes-semaines" className="titre-h3">Mes semaines</h2>
        <ul className="mt-3 flex flex-col gap-3">
          {RELEVE_WEEKS.map((w) => {
            const st = statutSemaine(releve, w.week, sent51, confirmed5253);
            return (
              <li key={w.week}>
                <Semaine
                  titre={`Semaine ${w.week}`}
                  sousTitre={sous(w.week)}
                  statut={st.statut}
                  libelleStatut={st.libelle}
                  etat={w.week === actif ? 'en-cours' : 'normale'}
                  actif={w.week === actif}
                  to={w.week === 51 ? '/app/semaine/51' : `/app/semaine/${w.week}`}
                />
              </li>
            );
          })}
        </ul>
      </section>
      <section aria-labelledby="mon-mois">
        <h2 id="mon-mois" className="titre-h3">Mon mois</h2>
        <TotauxDuMois totaux={monthTotals(releve, '2026-12')} className="mt-3" />
      </section>
    </aside>
  );
}
