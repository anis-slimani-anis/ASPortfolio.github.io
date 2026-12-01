import { ReactNode } from 'react';
import { formatDays, formatEuros } from '../domain/rules';
import { Pastille } from './Pastille';

/** Barre récap : Jours facturés · Absence · Frais, puis le bouton principal. États Prêt, Bloqué. */
export function BarreRecap({
  factures, absence, frais, bloquants = 0, action, className = '', flottante = true,
}: { factures: number; absence: number; frais: number; bloquants?: number; action: ReactNode; className?: string; flottante?: boolean }) {
  return (
    <>
    <section aria-label="Récapitulatif de la semaine" className={`${flottante ? 'fixed inset-x-0 bottom-0 z-20 lg:sticky lg:bottom-10' : ''} ${className}`}>
      <div className="flex flex-col gap-3 bg-fond-surface px-4 py-3 shadow-none md:flex-row md:items-center md:justify-between md:px-7 md:py-5 lg:rounded-carte">
        <dl className="flex items-end gap-6 md:gap-10">
          <Chiffre label="Jours facturés" valeur={formatDays(factures)} />
          <Chiffre label="Absence" valeur={formatDays(absence)} />
          <Chiffre label="Frais" valeur={formatEuros(frais)} />
        </dl>
        <div className="flex flex-wrap items-center gap-3 md:justify-end">
          {bloquants > 0 && <Pastille statut="bloquant">{bloquants} point{bloquants > 1 ? 's' : ''} bloquant{bloquants > 1 ? 's' : ''}</Pastille>}
          {action}
        </div>
      </div>
    </section>
    </>
  );
}

function Chiffre({ label, valeur }: { label: string; valeur: string }) {
  return (
    <div className="flex flex-col-reverse">
      <dd className="texte-chiffre whitespace-nowrap text-[20px] leading-7 md:text-chiffre">{valeur}</dd>
      <dt className="text-libelle text-texte-secondaire">{label}</dt>
    </div>
  );
}
