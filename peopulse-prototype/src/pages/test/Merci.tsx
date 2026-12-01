import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bouton, LienBouton } from '../../components/Bouton';
import { ChampTexteLong } from '../../components/Champ';
import { useApp } from '../../store/useApp';
import { tracker } from '../../test/tracker';
import { MiseEnPageTest } from './MiseEnPageTest';

export function Merci() {
  const endTest = useApp((s) => s.endTest);
  const [ease, setEase] = useState<number | null>(null);
  const [surprise, setSurprise] = useState('');
  const [missing, setMissing] = useState('');
  const [fini, setFini] = useState(false);
  const session = tracker.current;

  const envoyer = async () => {
    if (session && !session.endedAt) tracker.finishTask(false);
    await tracker.answer({ ease, surprise: surprise.trim(), missing: missing.trim() });
    endTest();
    setFini(true);
  };

  if (fini || !session) {
    return (
      <MiseEnPageTest>
        <div className="carte px-6 py-10 md:px-10">
          <h1 className="titre-h1">{fini ? 'Merci beaucoup !' : 'Aucun test en cours'}</h1>
          <p className="mt-3 text-corps">{fini ? 'Vos réponses sont enregistrées. Vous pouvez fermer cette page.' : 'Pour participer, commencez par la page d\'accueil du test.'}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LienBouton to="/test">Nouveau test</LienBouton>
            <LienBouton variante="fantome" to="/test/resultats">Voir les résultats</LienBouton>
          </div>
        </div>
      </MiseEnPageTest>
    );
  }

  return (
    <MiseEnPageTest>
      <form className="carte px-6 py-8 md:px-10 md:py-10" onSubmit={(e) => { e.preventDefault(); void envoyer(); }}>
        <h1 className="titre-h1">C'est terminé</h1>
        <p className="mt-3 text-corps">Trois questions, et c'est fini.</p>

        <fieldset className="mt-8">
          <legend className="text-corps font-semibold text-texte-principal">1. C'était facile ?</legend>
          <p className="text-petit text-texte-secondaire">De 1 (très difficile) à 7 (très facile).</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <label key={n} className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-carte font-titre text-bouton font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-action-primaire ${ease === n ? 'bg-action-primaire text-texte-inverse' : 'bg-action-secondaire text-texte-principal hover:bg-action-secondaire-survol'}`}>
                <input type="radio" name="ease" value={n} checked={ease === n} onChange={() => setEase(n)} className="sr-only" />
                {n}
              </label>
            ))}
          </div>
        </fieldset>

        <ChampTexteLong className="mt-8" libelle="2. Qu'est-ce qui vous a surpris ?" value={surprise} onChange={(e) => setSurprise(e.target.value)} />
        <ChampTexteLong className="mt-6" libelle="3. Qu'est-ce qui manquait ?" value={missing} onChange={(e) => setMissing(e.target.value)} />
        <p className="mt-3 text-libelle font-normal text-texte-secondaire">N'écrivez pas votre nom ni d'information personnelle.</p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Bouton type="submit">Envoyer mes réponses</Bouton>
          <Link to="/app/semaine/51" className="rounded-carte px-6 py-3 font-titre text-bouton font-semibold text-texte-lien hover:bg-fond-teinte">Revenir au prototype</Link>
        </div>
      </form>
    </MiseEnPageTest>
  );
}
