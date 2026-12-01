import { KeyboardEvent, useId, useRef } from 'react';

export interface OptionSegment<T extends string> { valeur: T; libelle: string }

/** Commande segmentée : 2 ou 3 options, option active sur fond blanc. Rayon 8 (6 pour les options). */
export function Segment<T extends string>({
  libelle, options, valeur, onChange, libelleVisible = true, className = '',
}: {
  libelle: string; options: OptionSegment<T>[]; valeur: T; onChange: (v: T) => void; libelleVisible?: boolean; className?: string;
}) {
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const n = (i + delta + options.length) % options.length;
    onChange(options[n].valeur);
    refs.current[n]?.focus();
  };
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <span id={id} className={libelleVisible ? 'text-libelle text-texte-principal' : 'sr-only'}>{libelle}</span>
      <div role="radiogroup" aria-labelledby={id} className="inline-flex w-fit max-w-full gap-1 rounded-carte bg-fond-teinte p-1">
        {options.map((o, i) => {
          const actif = o.valeur === valeur;
          return (
            <button
              key={o.valeur}
              ref={(el) => (refs.current[i] = el)}
              type="button"
              role="radio"
              aria-checked={actif}
              tabIndex={actif ? 0 : -1}
              onClick={() => onChange(o.valeur)}
              onKeyDown={(e) => onKey(e, i)}
              className={`rounded-option px-[18px] py-[9px] text-corps transition-colors ${
                actif ? 'bg-fond-surface font-semibold text-texte-principal' : 'font-normal text-texte-secondaire hover:text-texte-principal'
              }`}
            >
              {o.libelle}
            </button>
          );
        })}
      </div>
    </div>
  );
}
