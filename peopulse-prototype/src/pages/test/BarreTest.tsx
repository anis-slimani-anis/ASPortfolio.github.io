import { useState } from 'react';
import { Bouton } from '../../components/Bouton';
import { Modale } from '../../components/Fenetre';
import { useApp } from '../../store/useApp';
import { MISSION } from './mission';

export function BarreTest() {
  const p = useApp((s) => s.testParticipant);
  const [voir, setVoir] = useState(false);
  return (
    <div className="flex items-center justify-center gap-4 bg-fond-teinte px-4 py-1.5 text-libelle text-texte-principal">
      <span>Test en cours · participant {p}</span>
      <button type="button" className="rounded-option px-1 font-medium text-texte-lien underline" onClick={() => setVoir(true)}>Revoir la mission</button>
      {voir && (
        <Modale titre="Votre mission" onClose={() => setVoir(false)} pied={<Bouton onClick={() => setVoir(false)}>C'est noté</Bouton>}>
          <p className="text-corps text-texte-courant">{MISSION}</p>
        </Modale>
      )}
    </div>
  );
}
