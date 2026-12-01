type P = { className?: string };
const base = { 'aria-hidden': true, focusable: false } as const;

export const IconeFermer = ({ className = 'h-5 w-5' }: P) => (
  <svg {...base} className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M5 5l10 10M15 5L5 15" /></svg>
);
export const IconeCoche = ({ className = 'h-3.5 w-3.5' }: P) => (
  <svg {...base} className={className} viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7.2l2.6 2.6L11 4.4" /></svg>
);
export const IconeFleche = ({ className = 'h-4 w-4' }: P) => (
  <svg {...base} className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M13 8H3M7 4L3 8l4 4" /></svg>
);
export const IconeMenu = ({ className = 'h-6 w-6' }: P) => (
  <svg {...base} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
export const IconeChevron = ({ className = 'h-4 w-4' }: P) => (
  <svg {...base} className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6l4 4 4-4" /></svg>
);

/** Fait défiler jusqu'à une section et y place le focus (remplace les ancres « # » en routeur hash). */
export function allerA(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  el.focus({ preventScroll: true });
}
