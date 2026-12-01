import { useState } from 'react';
import { LigneDecision } from '../store/useApp';
import { Bouton } from './Bouton';
import { ChampTexteLong } from './Champ';

/** Ligne manager : À regarder (fond ambre clair, « Refuser la ligne » et « OK »), Acceptée, Refusée (fond rouge clair + motif). */
export function LigneManager({
  titre, detail, etat, motifRefus, onDecide, verrouille,
}: {
  titre: string; detail: string; etat: LigneDecision; motifRefus?: string; onDecide: (d: LigneDecision, motif?: string) => void; verrouille?: boolean;
}) {
  const [refusEnCours, setRefusEnCours] = useState(false);
  const [motif, setMotif] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);

  const fond = etat === 'acceptee' ? 'bg-retour-succes-fond' : etat === 'refusee' ? 'bg-retour-bloquant-fond' : 'bg-retour-alerte-fond';

  return (
    <div className={`rounded-carte px-5 py-5 ${fond}`}>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <p className="text-corps font-semibold text-texte-principal">{titre}</p>
          <p className="text-petit text-texte-secondaire">{detail}</p>
          {etat === 'acceptee' && <p className="mt-1 text-petit font-medium text-statut-travaille-texte">Ligne acceptée.</p>}
          {etat === 'refusee' && (
            <p className="mt-1 text-petit font-medium text-[#A3221A]">Ligne refusée. Motif : « {motifRefus} »</p>
          )}
        </div>
        {!verrouille && etat === 'a-regarder' && !refusEnCours && (
          <div className="flex shrink-0 gap-2">
            <Bouton variante="fantome" onClick={() => setRefusEnCours(true)}>Refuser la ligne</Bouton>
            <Bouton variante="secondaire" onClick={() => onDecide('acceptee')}>OK</Bouton>
          </div>
        )}
        {!verrouille && etat !== 'a-regarder' && (
          <Bouton variante="fantome" className="shrink-0" onClick={() => { onDecide('a-regarder'); setRefusEnCours(false); setMotif(''); }}>
            Annuler mon choix
          </Bouton>
        )}
      </div>
      {refusEnCours && etat === 'a-regarder' && (
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!motif.trim()) return setErreur('Dites à Léa pourquoi, en une phrase.');
            onDecide('refusee', motif.trim());
            setRefusEnCours(false);
          }}
        >
          <ChampTexteLong libelle="Pourquoi refuser cette ligne ?" aide="Léa verra ce motif et pourra corriger la ligne." erreur={erreur} value={motif} onChange={(e) => { setMotif(e.target.value); setErreur(null); }} rows={2} autoFocus />
          <div className="flex gap-2">
            <Bouton type="submit">Refuser la ligne</Bouton>
            <Bouton variante="fantome" onClick={() => { setRefusEnCours(false); setErreur(null); }}>Annuler</Bouton>
          </div>
        </form>
      )}
    </div>
  );
}
