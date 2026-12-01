import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alerte } from '../../components/Alerte';
import { Bouton } from '../../components/Bouton';
import { BarreRecap } from '../../components/BarreRecap';
import { IconeFleche } from '../../components/Icones';
import { Semaine } from '../../components/Semaine';
import { TotauxDuMois } from '../../components/TotauxDuMois';
import { findWeek } from '../../domain/calendar';
import { fraisOfWeek, monthTotals, ReviewItem, reviewWeek, weekSummary } from '../../domain/rules';
import { useApp } from '../../store/useApp';
import { evaluateTask } from '../../test/task';
import { tracker } from '../../test/tracker';
import { plageSemaine, statutSemaine } from './commun';

const pluriel = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);

export function Recap() {
  const nav = useNavigate();
  const { releve, checked, toggleChecked, sent51, sendWeek51, confirmed5253 } = useApp();
  const s51 = findWeek(51);
  const review = reviewWeek(releve, s51);
  const summary = weekSummary(releve, s51);
  const nbFrais = fraisOfWeek(releve, s51).length;
  const bloque = review.blocking.length > 0;
  const restants = review.toCheck.filter((i) => !checked.includes(i.id)).length;
  const vu = useRef(false);

  useEffect(() => {
    tracker.page('recap');
    if (!vu.current) {
      vu.current = true;
      tracker.recapSeen(review.blocking.map((b) => b.id));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (sent51) nav('/app/semaine/51', { replace: true });
  }, [sent51, nav]);

  const modifier = (item: ReviewItem) => {
    if (item.target.kind === 'frais') return nav(`/app/semaine/51?ouvrir=frais&id=${item.target.id}`);
    const info = summary.days.find((d) => d.date === (item.target as { date: string }).date);
    if (info?.status === 'vide') return nav(`/app/semaine/51?ouvrir=jour&jour=${item.target.date}`);
    return nav(`/app/semaine/51?ouvrir=absence&jour=${item.target.date}`);
  };

  const envoyer = () => {
    if (bloque) return;
    tracker.sendAttempt();
    tracker.finishTask(evaluateTask(releve));
    sendWeek51();
  };

  const sousTitre = bloque
    ? `On a tout relu. ${review.blocking.length} ${pluriel(review.blocking.length, 'point bloque', 'points bloquent')} l'envoi.`
    : restants > 0
      ? `On a tout relu. Il reste ${restants} ${pluriel(restants, 'point', 'points')} à regarder.`
      : 'On a tout relu. Tout est bon, vous pouvez envoyer.';

  const plusTard = [52, 53].map(findWeek);

  return (
    <div className="mx-auto grid max-w-[1344px] grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_400px] xl:gap-10">
      <div className="flex min-w-0 flex-col">
        <Link to="/app/semaine/51" onClick={() => tracker.back()} className="inline-flex w-fit items-center gap-1.5 rounded-option text-corps font-semibold text-texte-lien hover:underline">
          <IconeFleche /> Retour à la semaine 51
        </Link>
        <h1 className="titre-h1 mt-2">Avant d'envoyer la semaine 51</h1>
        <p className="mt-1.5 text-corps text-texte-secondaire" aria-live="polite">{sousTitre}</p>

        <section aria-labelledby="bloque" className="mt-8">
          <h2 id="bloque" className="titre-h3">Ce qui bloque : {review.blocking.length}</h2>
          <div className="mt-3 flex flex-col gap-3">
            {review.blocking.length === 0 ? (
              <Alerte type="succes" titre="Rien ne bloque">
                Tous les jours sont remplis{nbFrais ? ` et ${nbFrais === 2 ? 'les deux justificatifs sont là' : nbFrais === 1 ? 'le justificatif est là' : `les ${nbFrais} justificatifs sont là`}` : ''}.
              </Alerte>
            ) : (
              review.blocking.map((b) => (
                <Alerte key={b.id} type="bloquant" titre={b.title} action={<Bouton variante="secondaire" onClick={() => modifier(b)}>Corriger</Bouton>}>
                  {b.text}
                </Alerte>
              ))
            )}
          </div>
        </section>

        <section aria-labelledby="verifier" className="mt-8">
          <h2 id="verifier" className="titre-h3">À vérifier : {review.toCheck.length}</h2>
          <div className="mt-3 flex flex-col gap-6">
            {review.toCheck.length === 0 && <p className="text-petit text-texte-secondaire">Rien à vérifier cette semaine.</p>}
            {review.toCheck.map((item) => {
              const ok = checked.includes(item.id);
              return (
                <div key={item.id} className="flex flex-col gap-3">
                  <Alerte type={ok ? 'succes' : 'alerte'} titre={item.title}>
                    {ok ? 'C\'est noté, vous avez confirmé.' : item.text}
                  </Alerte>
                  <div className="flex flex-wrap items-center gap-3">
                    {ok ? (
                      <Bouton variante="fantome" onClick={() => toggleChecked(item.id, false)}>Annuler</Bouton>
                    ) : (
                      <>
                        <Bouton variante="secondaire" onClick={() => toggleChecked(item.id, true)}>Oui, c'est ça</Bouton>
                        <Bouton variante="fantome" onClick={() => modifier(item)}>Modifier</Bouton>
                      </>
                    )}
                    {item.auto && (
                      <span className="inline-flex items-center gap-1.5 rounded-pastille bg-fond-teinte px-2.5 py-1 text-libelle text-texte-principal">
                        <span aria-hidden>✦</span> Repéré par la relecture automatique
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="plus-tard" className="mt-8">
          <h2 id="plus-tard" className="titre-h3">Prêt pour plus tard : {plusTard.length}</h2>
          <ul className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {plusTard.map((w) => {
              const st = statutSemaine(releve, w.week, sent51, confirmed5253);
              return (
                <li key={w.week}>
                  <Semaine titre={`Semaine ${w.week}`} sousTitre={plageSemaine(w, true)} statut={st.statut} to={`/app/semaine/${w.week}`} />
                </li>
              );
            })}
          </ul>
        </section>

        <div className="min-h-[60px] flex-1" />
        <div>
          <BarreRecap
            factures={summary.billed}
            absence={summary.absent}
            frais={summary.frais}
            bloquants={review.blocking.length}
            action={
              <Bouton onClick={envoyer} disabled={bloque} aria-describedby={bloque ? 'bloque' : undefined}>
                Envoyer la semaine 51
              </Bouton>
            }
          />
        </div>
      </div>

      <aside aria-labelledby="facture" className="flex flex-col">
        <h2 id="facture" className="titre-h3">Ce qui part en facture</h2>
        <TotauxDuMois totaux={monthTotals(releve, '2026-12')} className="mt-3" />
        {releve.absence && releve.absence.to >= '2027-01-01' && (
          <Alerte type="info" className="mt-3" titre="La semaine 53 est coupée en deux">
            Du 28 au 31 : décembre. Du 1er au 3 : janvier.
          </Alerte>
        )}
      </aside>
    </div>
  );
}
