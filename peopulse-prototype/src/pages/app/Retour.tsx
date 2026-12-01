import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Alerte } from '../../components/Alerte';
import { Bouton } from '../../components/Bouton';
import { BarreRecap } from '../../components/BarreRecap';
import { CaseJour } from '../../components/CaseJour';
import { Tag } from '../../components/Pastille';
import { findWeek } from '../../domain/calendar';
import { dayNumber, monthKey, monthName } from '../../domain/dates';
import { formatNumber, monthTotals, weekSummary } from '../../domain/rules';
import { useApp } from '../../store/useApp';
import { tracker } from '../../test/tracker';

export function Retour() {
  const { releve, confirmed5253, confirmReturn, sent51 } = useApp();
  const semaines = [52, 53].map(findWeek);
  const resumes = semaines.map((w) => weekSummary(releve, w));
  const vides = resumes.reduce((a, s) => a + s.emptyDays.length, 0);
  const decembre = monthTotals(releve, '2026-12');

  useEffect(() => {
    tracker.page('retour');
  }, []);

  const tagSemaine = (i: number) => {
    const s = resumes[i];
    const mois = [...new Set(s.days.map((d) => monthKey(d.date)))];
    if (mois.length === 1) return `Facture de ${monthName(s.days[0].date)}`;
    return mois
      .map((m) => {
        const j = s.days.filter((d) => monthKey(d.date) === m).reduce((a, d) => a + d.absent + d.billed, 0);
        return `${formatNumber(j)} j sur ${monthName(`${m}-01`)}`;
      })
      .join(', ');
  };

  const titre = (i: number) => {
    const w = semaines[i];
    const m1 = monthName(w.monday);
    const m2 = monthName(w.sunday);
    return `Semaine ${w.week} · du ${dayNumber(w.monday)}${m1 === m2 ? '' : ` ${m1}`} au ${dayNumber(w.sunday)} ${m2}`;
  };

  return (
    <div className="mx-auto flex min-h-full max-w-[1344px] flex-col">
      <h1 className="titre-h1">Bon retour, Léa !</h1>
      <p className="mt-1.5 text-corps text-texte-secondaire">
        {vides ? `Il reste ${vides} jour${vides > 1 ? 's' : ''} à compléter avant de confirmer.` : 'Vos semaines 52 et 53 sont déjà remplies. Vérifiez, puis confirmez.'}
      </p>

      <div className="mt-6 flex flex-col gap-3 empty:hidden">
        {confirmed5253 && (
          <Alerte type="succes" annonce titre={`Décembre est complet : ${formatNumber(decembre.billed)} jours facturés.`}>
            Les semaines 52 et 53 sont confirmées. La facture de décembre peut partir.
          </Alerte>
        )}
        {!sent51 && (
          <Alerte type="info" titre="La semaine 51 n'est pas encore partie">
            <Link to="/app/semaine/51" className="font-medium text-texte-lien underline">Ouvrir la semaine 51</Link> pour la vérifier et l'envoyer.
          </Alerte>
        )}
      </div>

      {semaines.map((w, i) => (
        <section key={w.week} aria-labelledby={`s${w.week}`} className="mt-8">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id={`s${w.week}`} className="titre-h3">{titre(i)}</h2>
            <Tag ton="teinte">{tagSemaine(i)}</Tag>
          </div>
          <ul className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-7 md:gap-3">
            {w.days.map((d) => (
              <li key={d}><CaseJour date={d} status={resumes[i].days.find((x) => x.date === d)!.status} /></li>
            ))}
          </ul>
        </section>
      ))}
      <p className="mt-8 text-petit text-texte-secondaire">Les jours fériés sont posés et bloqués. Ils ne sont pas facturés.</p>
      {vides > 0 && (
        <p className="mt-2 text-petit text-texte-secondaire">
          Pour remplir un jour, ouvrez la <Link className="text-texte-lien underline" to="/app/semaine/52">semaine 52</Link> ou la <Link className="text-texte-lien underline" to="/app/semaine/53">semaine 53</Link>.
        </p>
      )}

      <div className="min-h-[60px] flex-1" />
      <div>
        <BarreRecap
          factures={resumes.reduce((a, s) => a + s.billed, 0)}
          absence={resumes.reduce((a, s) => a + s.absent, 0)}
          frais={resumes.reduce((a, s) => a + s.frais, 0)}
          bloquants={vides}
          action={
            <Bouton onClick={confirmReturn} disabled={confirmed5253 || vides > 0}>
              {confirmed5253 ? 'Semaines confirmées' : 'Confirmer les semaines 52 et 53'}
            </Bouton>
          }
        />
      </div>
    </div>
  );
}
