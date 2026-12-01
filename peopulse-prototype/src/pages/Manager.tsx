import { useEffect } from 'react';
import { Alerte } from '../components/Alerte';
import { Bouton } from '../components/Bouton';
import { BarreRecap } from '../components/BarreRecap';
import { CaseJour } from '../components/CaseJour';
import { LigneFrais } from '../components/LigneFrais';
import { LigneManager } from '../components/LigneManager';
import { Semaine } from '../components/Semaine';
import { findWeek } from '../domain/calendar';
import { releveFor } from '../domain/data';
import { Releve } from '../domain/model';
import { formatEuros, fraisOfWeek, isAboveCeiling, weekSummary } from '../domain/rules';
import { useApp } from '../store/useApp';

/** Exemple affiché côté manager : la nuit d'hôtel coûte 142 €, au-dessus du plafond de 120 €. */
function releveExemple(): Releve {
  const r = releveFor('maquette');
  r.frais = r.frais.map((f) => (f.type === 'hotel' ? { ...f, amount: 14200, motif: 'Seul hôtel libre près du client.' } : f));
  return r;
}

export function Manager() {
  const { manager, managerDecide, managerValidate } = useApp();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const r = releveExemple();
  const s51 = findWeek(51);
  const summary = weekSummary(r, s51);
  const frais = fraisOfWeek(r, s51);
  const aRegarder = frais.filter(isAboveCeiling);
  const conformes = frais.filter((f) => !isAboveCeiling(f));
  const hotel = aRegarder[0];

  const refusee = manager.hotel === 'refusee';
  const statutLea = manager.validated ? (refusee ? 'a-corriger' : 'valide') : 'a-valider';

  return (
    <div className="mx-auto grid max-w-[1344px] grid-cols-1 gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[400px_minmax(0,1fr)] xl:gap-10">
      <aside aria-labelledby="cette-semaine" className="order-2 lg:order-1">
        <h2 id="cette-semaine" className="titre-h3">Cette semaine</h2>
        <ul className="mt-3 flex flex-col gap-3">
          <li><Semaine titre="Léa Martin" sousTitre={`4,5 j · ${frais.length} frais`} statut={statutLea} etat="en-cours" /></li>
          <li><Semaine titre="Karim Benali" sousTitre="5 j" statut="valide" /></li>
          <li><Semaine titre="Sophie Durand" sousTitre="3 j · 1 frais" statut="valide" /></li>
        </ul>
      </aside>

      <div className="order-1 flex min-w-0 flex-col lg:order-2">
        <h1 className="titre-h1">Léa Martin · semaine 51</h1>
        <p className="mt-1.5 text-corps text-texte-secondaire">Mission Atelier Nova. Envoyé vendredi 18 à 17h40.</p>

        <div className="mt-6 flex flex-col gap-3">
          {manager.validated && (
            <Alerte type="succes" annonce titre="Semaine 51 validée">
              {refusee
                ? 'Tout est validé sauf la nuit d\'hôtel. Léa reçoit votre motif et peut corriger cette ligne.'
                : 'Léa est prévenue. Ses jours partent sur la facture de décembre.'}
            </Alerte>
          )}
          <Alerte type="info" titre="Ceci est un exemple">
            Pour montrer la vue manager, la nuit d'hôtel coûte ici {formatEuros(hotel.amount)}, au-dessus du plafond de 120 €.
          </Alerte>
        </div>

        <section aria-labelledby="a-regarder" className="mt-8">
          <h2 id="a-regarder" className="titre-h3">À regarder : {aRegarder.length}</h2>
          <div className="mt-3">
            <LigneManager
              titre={`${hotel.title} · ${formatEuros(hotel.amount)}`}
              detail={`Plafond 120 €. Motif : « ${hotel.motif} »`}
              etat={manager.hotel}
              motifRefus={manager.motifRefus}
              verrouille={manager.validated}
              onDecide={managerDecide}
            />
          </div>
        </section>

        <section aria-labelledby="conforme" className="mt-8">
          <h2 id="conforme" className="titre-h3">Le reste est conforme</h2>
          <ul className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-5 md:gap-3">
            {s51.days.slice(0, 5).map((d) => (
              <li key={d}>
                <CaseJour date={d} status={summary.days.find((x) => x.date === d)!.status} frais={frais.filter((f) => f.date === d).length} />
              </li>
            ))}
          </ul>
          <ul className="mt-3 flex flex-col gap-3">
            {conformes.map((f) => <li key={f.id}><LigneFrais frais={f} /></li>)}
          </ul>
        </section>

        <div className="min-h-[60px] flex-1" />
        <div>
          <BarreRecap
            factures={summary.billed}
            absence={summary.absent}
            frais={summary.frais}
            action={
              <Bouton onClick={() => { if (manager.hotel === 'a-regarder') managerDecide('acceptee'); managerValidate(); }} disabled={manager.validated}>
                {manager.validated ? 'Validée' : refusee ? 'Valider le reste' : 'Valider la semaine'}
              </Bouton>
            }
          />
        </div>
      </div>
    </div>
  );
}
