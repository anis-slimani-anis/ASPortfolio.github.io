import { useEffect, useRef, useState } from 'react';
import { useVerrouDefilement } from '../lib/verrouDefilement';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { IconeFermer, IconeMenu } from './Icones';
import { Wordmark } from './Wordmark';

export interface LienPortail { libelle: string; to: string; actif?: boolean }

/** Barre portail : wordmark, liens, puce mission, avatar. Lien actif souligné en framboise 3 px. Menu sous 768 px. */
export function BarrePortail({ liens, puce, initiales, nom }: { liens: LienPortail[]; puce: string; initiales: string; nom: string }) {
  const [ouvert, setOuvert] = useState(false);
  const bouton = useRef<HTMLButtonElement>(null);
  const loc = useLocation();
  useVerrouDefilement(ouvert);
  // Échap ferme le menu et rend le focus au bouton
  useEffect(() => {
    if (!ouvert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOuvert(false);
      bouton.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [ouvert]);
  useEffect(() => {
    setOuvert(false);
  }, [loc.pathname]);

  return (
    <header className="relative z-30 bg-fond-surface">
      <div className="flex h-[72px] items-center justify-between gap-6 px-4 md:px-6 lg:h-[100px] lg:px-10">
        <div className="flex h-full items-center gap-8">
          <Link to="/" aria-label="peopulse, accueil du prototype" className="rounded-option">
            <Wordmark className="text-[26px] leading-8 lg:text-[28px] lg:leading-9" />
          </Link>
          <nav aria-label="Navigation principale" className="hidden h-full md:block">
            <ul className="flex h-full items-stretch gap-7">
              {liens.map((l) => (
                <li key={l.libelle} className="flex">
                  <NavLink
                    to={l.to}
                    aria-current={l.actif ? 'page' : undefined}
                    className={`relative flex items-center text-corps transition-colors ${
                      l.actif
                        ? 'font-semibold text-texte-principal after:absolute after:inset-x-0 after:bottom-[14px] after:h-[3px] after:bg-action-primaire lg:after:bottom-[14px]'
                        : 'text-texte-secondaire hover:text-texte-principal'
                    }`}
                  >
                    {l.libelle}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="flex items-center gap-4 lg:gap-8">
          <span className="hidden rounded-pastille bg-fond-teinte px-3.5 py-1.5 whitespace-nowrap text-libelle text-texte-principal lg:inline-block">{puce}</span>
          <span role="img" aria-label={nom} className="flex h-10 w-10 items-center justify-center rounded-full bg-marine-900 text-libelle text-texte-inverse">{initiales}</span>
          <button
            ref={bouton}
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-option text-texte-principal hover:bg-fond-teinte md:hidden"
            aria-expanded={ouvert}
            aria-controls="menu-portail"
            aria-label={ouvert ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setOuvert((o) => !o)}
          >
            {ouvert ? <IconeFermer className="h-6 w-6" /> : <IconeMenu />}
          </button>
        </div>
      </div>
      {ouvert && (
        <div aria-hidden className="absolute inset-x-0 top-full h-[100dvh] bg-[rgba(18,13,91,0.42)] md:hidden" onClick={() => setOuvert(false)} />
      )}
      {ouvert && (
        <nav id="menu-portail" aria-label="Navigation principale" className="absolute inset-x-0 top-full bg-fond-surface px-4 pb-4 md:hidden">
          <ul className="flex flex-col">
            {liens.map((l) => (
              <li key={l.libelle}>
                <NavLink to={l.to} aria-current={l.actif ? 'page' : undefined} className={`block rounded-option px-3 py-3 text-corps ${l.actif ? 'bg-fond-teinte font-semibold text-texte-principal' : 'text-texte-secondaire'}`}>
                  {l.libelle}
                </NavLink>
              </li>
            ))}
          </ul>
          <p className="mt-2 px-3 text-libelle text-texte-secondaire">{puce}</p>
        </nav>
      )}
    </header>
  );
}

export const liensConsultant = (actif = 'Relevés'): LienPortail[] =>
  ['Missions', 'Relevés', 'Frais', 'Factures'].map((l) => ({
    libelle: l,
    to: l === 'Relevés' ? '/app' : `/app/hors-perimetre/${encodeURIComponent(l)}`,
    actif: l === actif,
  }));

export const liensManager = (actif = 'À valider'): LienPortail[] =>
  ['Équipe', 'À valider', 'Factures'].map((l) => ({
    libelle: l,
    to: l === 'À valider' ? '/manager' : `/manager/hors-perimetre/${encodeURIComponent(l)}`,
    actif: l === actif,
  }));
