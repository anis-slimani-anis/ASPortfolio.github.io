import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DATE_DEPART, DATE_RETOUR, useApp } from '../store/useApp';
import { Segment } from './Segment';

/** Barre de démo flottante et repliable. Invisible en mode test. */
export function BarreDemo() {
  const [ouverte, setOuverte] = useState(false);
  const nav = useNavigate();
  const { role, date, scenario, setRole, setDate, reset, testParticipant } = useApp();
  if (testParticipant) return null;

  return (
    <aside aria-label="Barre de démo" className="fixed bottom-[148px] right-4 z-40 max-w-[calc(100vw-32px)] md:bottom-[108px] lg:bottom-4 lg:left-4 lg:right-auto">
      {ouverte ? (
        <div className="flex w-[320px] max-w-full flex-col gap-4 rounded-carte bg-marine-900 p-4 text-texte-inverse">
          <div className="flex items-center justify-between">
            <p className="font-titre text-bouton font-semibold">Démo</p>
            <button type="button" onClick={() => setOuverte(false)} className="rounded-option px-2 py-1 text-libelle underline hover:bg-white/10">Replier</button>
          </div>
          <div className="[&_span]:text-texte-inverse">
            <Segment libelle="Rôle" valeur={role} options={[{ valeur: 'consultant', libelle: 'Consultant' }, { valeur: 'manager', libelle: 'Manager' }]}
              onChange={(r) => { setRole(r); nav(r === 'manager' ? '/manager' : '/app'); }} />
          </div>
          <div className="[&_span]:text-texte-inverse">
            <Segment libelle="Date simulée" valeur={date} options={[{ valeur: DATE_DEPART, libelle: '18 déc.' }, { valeur: DATE_RETOUR, libelle: '4 janv.' }]}
              onChange={(d) => { setDate(d); setRole('consultant'); nav('/app'); }} />
          </div>
          <div className="[&_span]:text-texte-inverse">
            <Segment libelle="Scénario" valeur={scenario} options={[{ valeur: 'maquette', libelle: 'Maquette' }, { valeur: 'vierge', libelle: 'Vierge' }]}
              onChange={(s) => { reset(s); setDate(date); nav(role === 'manager' ? '/manager' : '/app'); }} />
          </div>
          <button type="button" onClick={() => { reset('maquette'); nav('/app'); }} className="rounded-carte bg-white/10 px-4 py-2.5 font-titre text-bouton font-semibold hover:bg-white/20">
            Tout réinitialiser
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setOuverte(true)} aria-expanded={false} className="rounded-carte bg-marine-900 px-4 py-2.5 font-titre text-bouton font-semibold text-texte-inverse hover:bg-[#241d80]">
          Démo
        </button>
      )}
    </aside>
  );
}
