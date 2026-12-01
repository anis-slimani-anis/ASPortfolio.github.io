import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Bandeau } from '../../components/Bandeau';
import { Wordmark } from '../../components/Wordmark';

export function MiseEnPageTest({ children, large = false }: { children: ReactNode; large?: boolean }) {
  return (
    <div className="min-h-screen">
      <Bandeau />
      <header className="bg-fond-surface">
        <div className="flex h-[72px] items-center justify-between px-4 md:px-10">
          <Link to="/" aria-label="peopulse, accueil du prototype" className="rounded-option"><Wordmark className="text-[26px] leading-8" /></Link>
          <span className="rounded-pastille bg-fond-teinte px-3.5 py-1.5 text-libelle text-texte-principal">Test utilisateur</span>
        </div>
      </header>
      <main id="contenu" className={`mx-auto px-4 py-10 md:py-14 ${large ? 'max-w-[1200px]' : 'max-w-[720px]'}`}>{children}</main>
    </div>
  );
}
