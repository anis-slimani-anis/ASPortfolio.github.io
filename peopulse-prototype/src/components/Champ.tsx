import { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes, useId } from 'react';
import { IconeChevron } from './Icones';

interface Commun {
  libelle: ReactNode;
  aide?: ReactNode;
  erreur?: string | null;
  className?: string;
}

const champClasses = (erreur?: string | null) =>
  [
    'w-full rounded-champ border bg-fond-surface px-4 py-3 text-corps text-texte-courant placeholder:text-texte-secondaire transition-colors',
    'focus:outline-none focus-visible:outline-none focus:border-2 focus:px-[15px] focus:py-[11px]',
    erreur ? 'border-retour-bloquant border-2 px-[15px] py-[11px] focus:border-retour-bloquant' : 'border-bordure-defaut hover:border-bordure-forte focus:border-action-primaire',
  ].join(' ');

function Cadre({ id, libelle, aide, erreur, className = '', children }: Commun & { id: string; children: ReactNode }) {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="text-libelle text-texte-principal">{libelle}</label>
      {children}
      {erreur ? (
        <p id={`${id}-msg`} className="text-libelle font-medium text-retour-bloquant">{erreur}</p>
      ) : aide ? (
        <p id={`${id}-msg`} className="text-libelle font-normal text-texte-secondaire">{aide}</p>
      ) : null}
    </div>
  );
}

/** Champ : libellé, champ (contour #DFE3EA, rayon 6), aide. États Défaut, Focus (framboise), Erreur (rouge). */
export function Champ({ libelle, aide, erreur, className, ...input }: Commun & InputHTMLAttributes<HTMLInputElement>) {
  const auto = useId();
  const id = input.id ?? auto;
  return (
    <Cadre id={id} libelle={libelle} aide={aide} erreur={erreur} className={className}>
      <input
        {...input}
        id={id}
        aria-invalid={!!erreur || undefined}
        aria-describedby={erreur || aide ? `${id}-msg` : undefined}
        className={champClasses(erreur)}
      />
    </Cadre>
  );
}

export function ChampTexteLong({ libelle, aide, erreur, className, ...input }: Commun & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId();
  const id = input.id ?? auto;
  return (
    <Cadre id={id} libelle={libelle} aide={aide} erreur={erreur} className={className}>
      <textarea
        rows={3}
        {...input}
        id={id}
        aria-invalid={!!erreur || undefined}
        aria-describedby={erreur || aide ? `${id}-msg` : undefined}
        className={`${champClasses(erreur)} resize-y`}
      />
    </Cadre>
  );
}

export function ChampListe({ libelle, aide, erreur, className, children, ...select }: Commun & SelectHTMLAttributes<HTMLSelectElement>) {
  const auto = useId();
  const id = select.id ?? auto;
  return (
    <Cadre id={id} libelle={libelle} aide={aide} erreur={erreur} className={className}>
      <div className="relative">
        <select
          {...select}
          id={id}
          aria-invalid={!!erreur || undefined}
          aria-describedby={erreur || aide ? `${id}-msg` : undefined}
          className={`${champClasses(erreur)} cursor-pointer appearance-none pr-10`}
        >
          {children}
        </select>
        <IconeChevron className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-texte-secondaire" />
      </div>
    </Cadre>
  );
}
