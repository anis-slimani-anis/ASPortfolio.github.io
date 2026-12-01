import { Link } from 'react-router-dom';
import { Bandeau } from '../components/Bandeau';
import { LienBouton } from '../components/Bouton';
import { Pastille, StatutPastille, Tag } from '../components/Pastille';
import { Wordmark } from '../components/Wordmark';
import { allerA } from '../components/Icones';
import { releveFor } from '../domain/data';
import { formatDays, formatEuros, monthTotals } from '../domain/rules';
import { ApercuReleve } from './ApercuReleve';

const pieges: { statut: StatutPastille; titre: string; texte: string }[] = [
  { statut: 'absence', titre: 'Une absence sur deux mois', texte: 'Du vendredi 18 après-midi au dimanche 3 janvier. Une seule absence, mais deux factures : décembre et janvier.' },
  { statut: 'ferie', titre: 'Deux jours fériés', texte: 'Le 25 décembre et le 1er janvier tombent pendant l\'absence. Ils ne se facturent pas et ne comptent pas comme absence.' },
  { statut: 'demi', titre: 'Une demi-journée', texte: 'Vendredi 18, Léa travaille le matin et part l\'après-midi. Une moitié est facturée, l\'autre non.' },
  { statut: 'frais', titre: 'Des frais avec un plafond', texte: 'Un aller-retour à Lyon (89 €) et une nuit d\'hôtel (98 €, plafond 120 €). Chaque frais a son justificatif.' },
];

const decisions = [
  { n: '1', titre: 'On compte en jours et demi-journées.', ecran: 'Écran 1', texte: 'La mission est facturée au jour. Les heures n\'apportent rien ici.' },
  { n: '2', titre: 'L\'absence se déclare une seule fois.', ecran: 'Écrans 2 et 6', texte: 'L\'outil la répartit par semaine et par mois, retire les fériés et remplit d\'avance les semaines 52 et 53. Au retour : un clic.' },
  { n: '3', titre: 'Chaque frais est rattaché à un jour.', ecran: 'Écran 3', texte: 'Le plafond du contrat est affiché avant la saisie. Au-dessus, on explique, on n\'est pas bloqué. Le justificatif est obligatoire.' },
  { n: '4', titre: 'Un récap avant l\'envoi.', ecran: 'Écran 4', texte: 'Ce qui bloque, ce qu\'il faut vérifier, ce qui attend. Rien ne part avec une erreur.' },
  { n: '+', titre: 'Bonus, côté manager.', ecran: 'Écran 5', texte: 'Il ne voit que ce qui sort du cadre et refuse une ligne, pas toute la semaine.' },
];

const methode = [
  { l: 'M', nom: 'Map', texte: 'Comprendre le mois de décembre de Léa et de son manager, de la mission à la facture.', fait: true },
  { l: 'A', nom: 'Assess', texte: 'Lister les cas piégeux et ce qui fait revenir un relevé.', fait: true },
  { l: 'S', nom: 'Solve', texte: 'Trancher : jours et demi-journées, absence déclarée une fois, frais rattachés à un jour, récap avant envoi.', fait: true },
  { l: 'T', nom: 'Tailor', texte: 'Design system, wireframes, 6 écrans finaux, prototype cliquable et note d\'une page.', fait: true },
  { l: 'E', nom: 'Execute', texte: 'Ce prototype codé, responsive, déployé sur un environnement de test.', fait: false },
  { l: 'R', nom: 'Release', texte: 'Des tests avec 5 consultants, puis un pilote chez un client pour mesurer la North Star.', fait: false },
];

export function Accueil() {
  const dec = monthTotals(releveFor('maquette'), '2026-12');
  return (
    <div className="min-h-screen bg-fond-surface">
      <button type="button" onClick={() => allerA('contenu')} className="sr-only-focusable absolute left-2 top-2 z-[60] rounded-carte bg-fond-surface px-4 py-2 text-texte-lien">Aller au contenu</button>
      <Bandeau />
      <header className="bg-fond-surface">
        <div className="mx-auto flex h-[72px] max-w-[1344px] items-center justify-between gap-6 px-4 md:px-8 lg:h-[100px] lg:px-12 xl:px-0">
          <Link to="/" className="rounded-option" aria-label="peopulse, accueil du prototype"><Wordmark /></Link>
          <nav aria-label="Sections de la page" className="hidden lg:block">
            <ul className="flex gap-8 text-corps text-texte-secondaire">
              <li><button type="button" className="rounded-option hover:text-texte-principal" onClick={() => allerA('pieges')}>Le cas</button></li>
              <li><button type="button" className="rounded-option hover:text-texte-principal" onClick={() => allerA('proposition')}>Ma proposition</button></li>
              <li><button type="button" className="rounded-option hover:text-texte-principal" onClick={() => allerA('mesure')}>La mesure</button></li>
              <li><button type="button" className="rounded-option hover:text-texte-principal" onClick={() => allerA('methode')}>Ma méthode</button></li>
            </ul>
          </nav>
          <LienBouton to="/app" className="hidden md:inline-flex">Essayer le prototype</LienBouton>
        </div>
      </header>

      <main id="contenu">
        {/* 1. Hero */}
        <section className="bg-fond-page">
          <div className="mx-auto grid max-w-[1344px] grid-cols-1 items-center gap-10 px-4 py-12 md:px-8 md:py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:px-12 lg:py-20 xl:px-0">
            <div>
              <Tag ton="teinte">Cas pratique · Product Designer Senior</Tag>
              <h1 className="mt-4 font-titre text-[36px] font-bold leading-[44px] text-texte-principal md:text-[52px] md:leading-[60px]">Le relevé d'heures de fin d'année</h1>
              <p className="mt-5 max-w-[520px] text-[19px] leading-[30px] text-texte-courant">
                Une absence sur deux mois, deux fériés, une demi-journée et un aller-retour à Lyon. Envoyé du premier coup.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <LienBouton to="/app">Essayer le prototype</LienBouton>
                <LienBouton to="/test" variante="secondaire">Participer à un test</LienBouton>
              </div>
              <dl className="mt-10 grid max-w-[520px] grid-cols-3 gap-3">
                {[['Facturés', formatDays(dec.billed)], ['Absence', formatDays(dec.absent)], ['Frais', formatEuros(dec.fraisRefactures, false)]].map(([l, v]) => (
                  <div key={l} className="carte px-4 py-3">
                    <dt className="text-libelle text-texte-secondaire">{l} en décembre</dt>
                    <dd className="texte-chiffre">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <figure>
              <ApercuReleve />
              <figcaption className="mt-3 text-libelle font-normal text-texte-secondaire">Aperçu vivant de « Mon relevé » : les chiffres sont calculés, pas dessinés.</figcaption>
            </figure>
          </div>
        </section>

        {/* 2. Pourquoi décembre est piégeux */}
        <section id="pieges" aria-labelledby="t-pieges" className="mx-auto max-w-[1344px] px-4 py-14 md:px-8 md:py-20 lg:px-12 xl:px-0">
          <h2 id="t-pieges" className="titre-h2 md:text-[36px] md:leading-[44px]">Pourquoi décembre est piégeux</h2>
          <p className="mt-3 max-w-[720px] text-corps text-texte-courant">Léa Martin est consultante freelance. En décembre, elle doit envoyer un relevé juste alors que tout se complique. Une seule erreur et le relevé revient. La facture part en retard.</p>
          <ul className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
            {pieges.map((p) => (
              <li key={p.titre} className="rounded-carte bg-fond-page px-6 py-6">
                <Pastille statut={p.statut} />
                <h3 className="titre-h3 mt-4">{p.titre}</h3>
                <p className="mt-2 text-petit text-texte-courant">{p.texte}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* 3. Ce que je propose */}
        <section id="proposition" aria-labelledby="t-prop" className="bg-fond-page">
          <div className="mx-auto max-w-[1344px] px-4 py-14 md:px-8 md:py-20 lg:px-12 xl:px-0">
            <h2 id="t-prop" className="titre-h2 md:text-[36px] md:leading-[44px]">Ce que je propose</h2>
            <ol className="mt-8 grid grid-cols-1 gap-3 lg:grid-cols-2">
              {decisions.map((d) => (
                <li key={d.n} className="flex gap-4 rounded-carte bg-fond-surface px-6 py-6">
                  <span aria-hidden className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-pastille font-titre text-bouton font-semibold ${d.n === '+' ? 'bg-fond-teinte text-action-primaire' : 'bg-action-primaire text-texte-inverse'}`}>{d.n}</span>
                  <div>
                    <p className="flex flex-wrap items-baseline gap-x-3">
                      <span className="font-titre text-[18px] font-semibold leading-7 text-texte-principal">{d.titre}</span>
                      <span className="text-libelle font-normal text-texte-secondaire">{d.ecran}</span>
                    </p>
                    <p className="mt-1 text-corps text-texte-courant">{d.texte}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap gap-3">
              <LienBouton to="/app">Essayer le parcours de Léa</LienBouton>
              <LienBouton to="/manager" variante="secondaire">Voir la vue manager</LienBouton>
              <LienBouton to="/app?date=2027-01-04" variante="fantome">Le retour du 4 janvier</LienBouton>
            </div>
          </div>
        </section>

        {/* 4. Comment je saurai que ça marche */}
        <section id="mesure" aria-labelledby="t-mesure" className="mx-auto max-w-[1344px] px-4 py-14 md:px-8 md:py-20 lg:px-12 xl:px-0">
          <h2 id="t-mesure" className="titre-h2 md:text-[36px] md:leading-[44px]">Comment je saurai que ça marche</h2>
          <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-carte bg-fond-page px-6 py-7">
              <p className="text-libelle uppercase tracking-wide text-texte-lien">North Star</p>
              <h3 className="titre-h3 mt-2">Les relevés validés du premier coup</h3>
              <p className="mt-2 text-corps text-texte-courant">La part des relevés acceptés sans aller-retour avec le manager.</p>
            </div>
            <div className="rounded-carte bg-fond-page px-6 py-7">
              <p className="text-libelle uppercase tracking-wide text-texte-lien">Garde-fou</p>
              <h3 className="titre-h3 mt-2">Le temps pour remplir une semaine</h3>
              <p className="mt-2 text-corps text-texte-courant">Il ne doit pas augmenter. Sinon, on a déplacé l'effort.</p>
            </div>
          </div>
          <p className="mt-4 text-petit text-texte-secondaire">Le mode test de ce prototype mesure déjà les deux : envoi réussi du premier coup et temps par étape.</p>
        </section>

        {/* 5. Ma méthode */}
        <section id="methode" aria-labelledby="t-methode" className="bg-fond-page">
          <div className="mx-auto max-w-[1344px] px-4 py-14 md:px-8 md:py-20 lg:px-12 xl:px-0">
            <h2 id="t-methode" className="titre-h2 md:text-[36px] md:leading-[44px]">Ma méthode</h2>
            <ol className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {methode.map((m) => (
                <li key={m.nom} className="rounded-carte bg-fond-surface px-6 py-6">
                  <div className="flex items-center justify-between gap-3">
                    <p className="flex items-center gap-3">
                      <span aria-hidden className={`flex h-9 w-9 items-center justify-center rounded-pastille font-titre text-[18px] font-bold ${m.fait ? 'bg-marine-900 text-texte-inverse' : 'bg-fond-teinte text-action-primaire'}`}>{m.l}</span>
                      <span className="titre-h3">{m.nom}</span>
                    </p>
                    {m.fait ? <Pastille statut="valide">Fait</Pastille> : m.nom === 'Execute' ? <Pastille statut="envoye">Maintenant</Pastille> : <Pastille statut="brouillon">Ensuite</Pastille>}
                  </div>
                  <p className="mt-3 text-petit text-texte-courant">{m.texte}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      {/* 6. Pied de page */}
      <footer className="bg-marine-900 text-texte-inverse">
        <div className="mx-auto flex max-w-[1344px] flex-col gap-4 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-8 lg:px-12 xl:px-0">
          <div>
            <p className="font-titre text-h3 font-semibold">Anis Slimani</p>
            <p className="text-petit opacity-90">Product Designer · <a className="underline hover:opacity-80" href="https://anisslimani.com" target="_blank" rel="noopener">anisslimani.com</a></p>
          </div>
          <p className="text-libelle font-normal opacity-90">Prototype non officiel. Données fictives. Aucun lien avec le site peopulse.com.</p>
        </div>
      </footer>
    </div>
  );
}
