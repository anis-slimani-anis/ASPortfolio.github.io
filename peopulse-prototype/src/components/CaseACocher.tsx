import { useId } from 'react';
import { IconeCoche } from './Icones';

/** Case à cocher (ex. « Refacturé au client »). */
export function CaseACocher({ libelle, coche, onChange }: { libelle: string; coche: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-3 text-corps text-texte-principal">
      <span className="relative inline-flex">
        <input id={id} type="checkbox" checked={coche} onChange={(e) => onChange(e.target.checked)} className="peer h-5 w-5 cursor-pointer appearance-none rounded-pastille border border-bordure-forte bg-fond-surface checked:border-action-primaire checked:bg-action-primaire" />
        <IconeCoche className="pointer-events-none absolute left-[3px] top-[3px] h-3.5 w-3.5 text-texte-inverse opacity-0 peer-checked:opacity-100" />
      </span>
      {libelle}
    </label>
  );
}
