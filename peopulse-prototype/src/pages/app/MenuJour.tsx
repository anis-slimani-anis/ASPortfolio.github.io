import { KeyboardEvent, useEffect, useRef } from 'react';

/** Petit menu sur un jour « À compléter » : travaillé ou absente. */
export function MenuJour({ onTravaille, onAbsente, onClose }: { onTravaille: () => void; onAbsente: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const onDoc = (e: MouseEvent) => !ref.current?.parentElement?.contains(e.target as Node) && onClose();
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [onClose]);
  const onKey = (e: KeyboardEvent) => {
    const items = [...(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
    if (e.key === 'Tab') onClose();
  };
  const item = 'block w-full rounded-option px-3 py-2.5 text-left text-petit text-texte-principal hover:bg-fond-teinte focus-visible:bg-fond-teinte';
  return (
    <div ref={ref} role="menu" onKeyDown={onKey} className="absolute left-0 right-0 top-full z-30 mt-1 min-w-[200px] rounded-carte bg-fond-surface p-1.5 shadow-modale">
      <button type="button" role="menuitem" className={item} onClick={onTravaille}>J'ai travaillé ce jour</button>
      <button type="button" role="menuitem" className={item} onClick={onAbsente}>J'étais absente</button>
    </div>
  );
}
