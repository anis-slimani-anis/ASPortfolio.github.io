import { ReactNode, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useVerrouDefilement } from '../lib/verrouDefilement';
import { IconeFermer } from './Icones';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Piège de focus + fermeture par Échap + retour du focus à l'ouverture. */
function usePiegeFocus(ref: React.RefObject<HTMLElement>, onClose: () => void) {
  const fermer = useRef(onClose);
  fermer.current = onClose;
  useVerrouDefilement();
  useEffect(() => {
    const avant = document.activeElement as HTMLElement | null;
    const el = ref.current!;
    const premier = el.querySelector<HTMLElement>('[data-autofocus]') ?? el.querySelectorAll<HTMLElement>(FOCUSABLE)[0];
    premier?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        fermer.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => x.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      avant?.focus?.({ preventScroll: true });
    };
  }, [ref]);
}

/** En-tête de fenêtre : titre H2, sous-titre, bouton fermer (✕). */
export function EnTeteFenetre({ titreId, titre, sousTitre, onClose }: { titreId: string; titre: string; sousTitre?: ReactNode; onClose: () => void }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 id={titreId} className="titre-h2">{titre}</h2>
        {sousTitre && <p className="mt-1 text-petit text-texte-secondaire">{sousTitre}</p>}
      </div>
      <button type="button" onClick={onClose} aria-label="Fermer" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-option bg-fond-teinte text-texte-principal hover:bg-action-secondaire">
        <IconeFermer />
      </button>
    </div>
  );
}

interface FenetreProps {
  titre: string;
  sousTitre?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  pied: ReactNode;
}

const voile = 'fixed inset-0 z-50 overscroll-contain bg-[rgba(18,13,91,0.42)]';

/** Fenêtre modale (680 px), plein écran sous 768 px. Seule avec le panneau à porter une ombre. */
export function Modale({ titre, sousTitre, onClose, children, pied }: FenetreProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titreId = useId();
  usePiegeFocus(ref, onClose);
  return createPortal(
    <div className={`${voile} flex items-start justify-center overflow-y-auto md:py-[76px]`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={titreId} className="flex min-h-full w-full flex-col overflow-hidden bg-fond-surface shadow-modale md:min-h-0 md:max-w-[680px] md:rounded-modale">
        <div className="flex-1 px-5 pb-6 pt-6 md:px-7 md:pt-7">
          <EnTeteFenetre titreId={titreId} titre={titre} sousTitre={sousTitre} onClose={onClose} />
          <div className="mt-8">{children}</div>
        </div>
        <div className="sticky bottom-0 flex justify-end gap-3 bg-fond-page px-5 py-5 md:static md:px-7">{pied}</div>
      </div>
    </div>,
    document.body,
  );
}

/** Panneau latéral (560 px) à droite, plein écran sous 768 px. */
export function Panneau({ titre, sousTitre, onClose, children, pied }: FenetreProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titreId = useId();
  usePiegeFocus(ref, onClose);
  return createPortal(
    <div className={voile} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={titreId} className="absolute inset-y-0 right-0 flex w-full flex-col bg-fond-surface shadow-modale md:w-[560px]">
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-8 pt-6 md:px-7">
          <EnTeteFenetre titreId={titreId} titre={titre} sousTitre={sousTitre} onClose={onClose} />
          <div className="mt-8">{children}</div>
        </div>
        <div className="flex justify-end gap-3 bg-fond-page px-5 py-5 md:px-7">{pied}</div>
      </div>
    </div>,
    document.body,
  );
}
