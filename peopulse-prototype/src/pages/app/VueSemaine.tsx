import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Alerte } from '../../components/Alerte';
import { Bouton, LienBouton } from '../../components/Bouton';
import { BarreRecap } from '../../components/BarreRecap';
import { CaseJour } from '../../components/CaseJour';
import { LigneFrais } from '../../components/LigneFrais';
import { findWeek, RELEVE_WEEKS } from '../../domain/calendar';
import { capitalize, dayName, dayNumber, IsoDate, monthName } from '../../domain/dates';
import { fraisOfWeek, reviewWeek, weekSummary } from '../../domain/rules';
import { DATE_RETOUR, useApp } from '../../store/useApp';
import { tracker } from '../../test/tracker';
import { ColonneGauche, plageSemaine } from './commun';
import { MenuJour } from './MenuJour';
import { ModaleAbsence } from './ModaleAbsence';
import { PanneauFrais } from './PanneauFrais';

export function VueSemaine({ numero }: { numero?: number }) {
  const params = useParams();
  const n = numero ?? Number(params.n ?? 51);
  const semaine = RELEVE_WEEKS.find((w) => w.week === n) ?? findWeek(51);
  const [search, setSearch] = useSearchParams();
  const { releve, sent51, confirmed5253, date, markWorked, testParticipant } = useApp();

  const [absenceOuverte, setAbsenceOuverte] = useState<{ debut?: IsoDate } | null>(null);
  const [fraisOuvert, setFraisOuvert] = useState<{ id?: string } | null>(null);
  const [menuJour, setMenuJour] = useState<IsoDate | null>(null);

  useEffect(() => {
    tracker.page('releve');
  }, []);

  // Ouverture demandée depuis le récap (« Modifier »).
  useEffect(() => {
    const ouvrir = search.get('ouvrir');
    if (!ouvrir) return;
    if (ouvrir === 'absence') setAbsenceOuverte({ debut: search.get('jour') ?? undefined });
    else if (ouvrir === 'frais') setFraisOuvert({ id: search.get('id') ?? undefined });
    else if (ouvrir === 'jour') setMenuJour(search.get('jour'));
    setSearch({}, { replace: true });
  }, [search, setSearch]);

  const summary = weekSummary(releve, semaine);
  const frais = fraisOfWeek(releve, semaine);
  const review = reviewWeek(releve, semaine);
  const editable = (n === 51 && !sent51) || ((n === 52 || n === 53) && !confirmed5253);
  const a = releve.absence;

  const titreAbsence = a
    ? `Absente du ${dayName(a.from)}${a.fromHalf === 'apres-midi' ? ' après-midi' : ''} au ${dayNumber(a.to)} ${monthName(a.to)}`
    : null;
  const semainesRemplies = a
    ? RELEVE_WEEKS.filter((w) => w.week > n && weekSummary(releve, w).absent > 0 && weekSummary(releve, w).emptyDays.length === 0).map((w) => w.week)
    : [];
  const absenceVisible = a && a.to >= semaine.monday;

  const sousTitre = {
    50: `${plageSemaine(semaine)}. Validée par Atelier Nova.`,
    51: sent51 ? `${plageSemaine(semaine)}. Envoyée vendredi 18.` : `${plageSemaine(semaine)}. À envoyer vendredi 18.`,
    52: `${plageSemaine(semaine)}. ${summary.emptyDays.length ? 'À compléter.' : confirmed5253 ? 'Confirmée.' : 'Déjà remplie, à confirmer au retour.'}`,
    53: `${plageSemaine(semaine)}. ${summary.emptyDays.length ? 'À compléter.' : confirmed5253 ? 'Confirmée.' : 'Déjà remplie, à confirmer au retour.'}`,
  }[n];

  const weekend = semaine.days.slice(5);

  let action;
  if (n === 51 && !sent51) action = <LienBouton to="/app/recap">Vérifier et envoyer</LienBouton>;
  else if (n === 51) action = <Bouton disabled>Envoyée</Bouton>;
  else if (n === 50) action = <Bouton disabled>Validée</Bouton>;
  else if (confirmed5253) action = <Bouton disabled>Confirmée</Bouton>;
  else if (date === DATE_RETOUR) action = <LienBouton to="/app">Confirmer au retour</LienBouton>;
  else action = <Bouton disabled>À confirmer au retour</Bouton>;

  return (
    <div className="mx-auto grid max-w-[1344px] grid-cols-1 gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[400px_minmax(0,1fr)] xl:gap-10">
      <div className="order-2 lg:order-1">
        <ColonneGauche actif={n} />
      </div>

      <div className="order-1 flex min-w-0 flex-col lg:order-2">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="titre-h1">Semaine {n}</h1>
            <p className="mt-1.5 text-corps text-texte-secondaire">{sousTitre}</p>
          </div>
          {editable && (
            <Bouton variante="secondaire" className="self-start md:mt-3.5" onClick={() => setAbsenceOuverte({})}>Déclarer une absence</Bouton>
          )}
        </div>

        <div className="mt-8 flex flex-col gap-3 empty:hidden">
          {n === 51 && sent51 && (
            <Alerte type="succes" annonce titre="Semaine 51 envoyée" action={testParticipant ? <LienBouton to="/test/merci">Terminer le test</LienBouton> : undefined}>
              Atelier Nova la reçoit. On vous prévient dès qu'elle est validée.
            </Alerte>
          )}
          {absenceVisible && titreAbsence && (
            <Alerte type="info" titre={titreAbsence}>
              {semainesRemplies.length
                ? `${semainesRemplies.length > 1 ? 'Les semaines' : 'La semaine'} ${semainesRemplies.join(' et ')} ${semainesRemplies.length > 1 ? 'sont déjà remplies' : 'est déjà remplie'}. Vous les confirmerez au retour.`
                : 'Les jours d\'absence sont posés. Les fériés ne comptent pas.'}
            </Alerte>
          )}
        </div>

        <section aria-label="Jours de la semaine" className="mt-8">
          <ul className="grid grid-cols-1 gap-2 md:grid-cols-5 md:gap-3">
            {semaine.days.slice(0, 5).map((d) => {
              const info = summary.days.find((x) => x.date === d)!;
              const fraisJour = frais.filter((f) => f.date === d);
              const clickable = editable && info.status === 'vide';
              return (
                <li key={d}>
                  <CaseJour
                    date={d}
                    status={info.status}
                    frais={fraisJour.length}
                    justificatifManquant={fraisJour.some((f) => !f.file)}
                    onClick={clickable ? () => setMenuJour(menuJour === d ? null : d) : undefined}
                    ariaExpanded={clickable ? menuJour === d : undefined}
                  >
                    {menuJour === d && (
                      <MenuJour
                        onClose={() => setMenuJour(null)}
                        onTravaille={() => { markWorked(d); setMenuJour(null); }}
                        onAbsente={() => { setMenuJour(null); setAbsenceOuverte({ debut: d }); }}
                      />
                    )}
                  </CaseJour>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-petit text-texte-secondaire">
            {capitalize(dayName(weekend[0]))} et {dayName(weekend[1])} : week-end, rien à remplir.
          </p>
        </section>

        {(n === 51 || frais.length > 0) && (
          <section aria-labelledby="titre-frais" className="mt-8">
            <div className="flex items-center justify-between gap-4">
              <h2 id="titre-frais" className="titre-h3">{frais.length ? 'Frais · déplacement à Lyon' : 'Frais'}</h2>
              {editable && n === 51 && (
                <Bouton variante="fantome" onClick={() => setFraisOuvert({})}>+ Ajouter un frais</Bouton>
              )}
            </div>
            <ul className="mt-3 flex flex-col gap-3">
              {frais.map((f) => (
                <li key={f.id}><LigneFrais frais={f} onClick={editable ? () => setFraisOuvert({ id: f.id }) : undefined} /></li>
              ))}
              {frais.length === 0 && (
                <li className="carte px-6 py-6 text-petit text-texte-secondaire">Pas encore de frais cette semaine. Un trajet, un hôtel, un repas ? Ajoutez-le au jour où il a eu lieu.</li>
              )}
            </ul>
          </section>
        )}

        <div className="min-h-[60px] flex-1" />
        <div>
          <BarreRecap
            factures={summary.billed}
            absence={summary.absent}
            frais={summary.frais}
            bloquants={editable ? review.blocking.length : 0}
            action={action}
          />
        </div>
      </div>

      {absenceOuverte && <ModaleAbsence debut={absenceOuverte.debut} onClose={() => setAbsenceOuverte(null)} />}
      {fraisOuvert && <PanneauFrais semaine={findWeek(51)} fraisId={fraisOuvert.id} onClose={() => setFraisOuvert(null)} />}
    </div>
  );
}
