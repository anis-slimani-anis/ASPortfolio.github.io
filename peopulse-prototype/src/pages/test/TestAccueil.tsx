import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bouton } from '../../components/Bouton';
import { CaseACocher } from '../../components/CaseACocher';
import { ChampListe } from '../../components/Champ';
import { useApp } from '../../store/useApp';
import { tracker } from '../../test/tracker';
import { MISSION } from './mission';
import { MiseEnPageTest } from './MiseEnPageTest';

const CODES = Array.from({ length: 9 }, (_, i) => `P${i + 1}`);

export function TestAccueil() {
  const nav = useNavigate();
  const startTest = useApp((s) => s.startTest);
  const [code, setCode] = useState('');
  const [accord, setAccord] = useState(false);
  const [etape, setEtape] = useState<'accueil' | 'mission'>('accueil');

  const commencer = () => {
    tracker.start(code);
    startTest(code);
    nav('/app/semaine/51');
  };

  return (
    <MiseEnPageTest>
      {etape === 'accueil' ? (
        <div className="carte px-6 py-8 md:px-10 md:py-10">
          <h1 className="titre-h1">Merci de participer</h1>
          <p className="mt-3 text-corps text-texte-courant">Ce test dure une dizaine de minutes. On teste le prototype, pas vous : il n'y a pas de mauvaise réponse.</p>
          <div className="mt-8 flex flex-col gap-6">
            <ChampListe libelle="Votre code participant" aide="Il vous a été donné par la personne qui anime le test. Pas de nom, pas d'e-mail." value={code} onChange={(e) => setCode(e.target.value)}>
              <option value="" disabled>Choisissez votre code</option>
              {CODES.map((c) => <option key={c} value={c}>{c}</option>)}
            </ChampListe>
            <CaseACocher coche={accord} onChange={setAccord} libelle="Je participe à un test d'un prototype fictif. Mes clics et mes temps sont enregistrés de façon anonyme." />
          </div>
          <div className="mt-8">
            <Bouton disabled={!code || !accord} onClick={() => setEtape('mission')}>Voir ma mission</Bouton>
          </div>
        </div>
      ) : (
        <div className="carte px-6 py-8 md:px-10 md:py-10">
          <p className="text-libelle text-texte-lien">Participant {code}</p>
          <h1 className="titre-h1 mt-1">Votre mission</h1>
          <p className="mt-4 rounded-carte bg-fond-teinte px-5 py-5 text-corps text-texte-principal">{MISSION}</p>
          <p className="mt-4 text-petit text-texte-secondaire">Pensez à voix haute si vous le pouvez. Vous pouvez relire la mission à tout moment en haut de l'écran.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Bouton onClick={commencer}>Commencer le test</Bouton>
            <Bouton variante="fantome" onClick={() => setEtape('accueil')}>Retour</Bouton>
          </div>
        </div>
      )}
    </MiseEnPageTest>
  );
}
