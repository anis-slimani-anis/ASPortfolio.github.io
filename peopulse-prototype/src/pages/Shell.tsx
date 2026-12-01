import { useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Bandeau } from '../components/Bandeau';
import { BarreDemo } from '../components/BarreDemo';
import { BarrePortail, liensConsultant, liensManager } from '../components/BarrePortail';
import { allerA } from '../components/Icones';
import { Scenario } from '../domain/data';
import { DATE_DEPART, DATE_RETOUR, useApp } from '../store/useApp';
import { tracker } from '../test/tracker';
import { BarreTest } from './test/BarreTest';

/** Applique ?scenario= et ?date= une seule fois, puis les retire de l'adresse. */
function useParametresDemo() {
  const [params, setParams] = useSearchParams();
  const { reset, setDate, testParticipant } = useApp();
  useEffect(() => {
    const scenario = params.get('scenario') as Scenario | null;
    const date = params.get('date');
    if (!scenario && !date) return;
    if (!testParticipant && (scenario === 'vierge' || scenario === 'maquette')) reset(scenario);
    if (date === DATE_RETOUR || date === DATE_DEPART) setDate(date);
    params.delete('scenario');
    params.delete('date');
    setParams(params, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);
}

/** En mode test : compte les clics par écran et les retours arrière du navigateur. */
function useMesuresTest(actif: boolean) {
  useEffect(() => {
    if (!actif) return;
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('button, a, input, select, label, textarea, [role="menuitem"]')) tracker.click();
    };
    const onPop = () => tracker.back();
    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPop);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPop);
    };
  }, [actif]);
}

export function Shell({ role }: { role: 'consultant' | 'manager' }) {
  useParametresDemo();
  const { testParticipant, setRole } = useApp();
  useMesuresTest(!!testParticipant);
  const loc = useLocation();
  useEffect(() => {
    setRole(role);
  }, [role, setRole]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loc.pathname]);

  const horsPerimetre = loc.pathname.includes('hors-perimetre');
  const actif = horsPerimetre ? decodeURIComponent(loc.pathname.split('/').pop() ?? '') : undefined;

  return (
    <div className="flex min-h-screen flex-col">
      <button type="button" onClick={() => allerA('contenu')} className="sr-only-focusable absolute left-2 top-2 z-[60] rounded-carte bg-fond-surface px-4 py-2 text-texte-lien">Aller au contenu</button>
      <Bandeau />
      {testParticipant && <BarreTest />}
      {role === 'consultant' ? (
        <BarrePortail liens={liensConsultant(actif)} puce="Mission · Atelier Nova" initiales="LM" nom="Léa Martin" />
      ) : (
        <BarrePortail liens={liensManager(actif)} puce="Équipe · 6 consultants" initiales="CR" nom="Claire Robin, manager" />
      )}
      <main id="contenu" tabIndex={-1} className="flex-1 px-4 pb-[152px] pt-6 md:px-8 md:pb-[112px] lg:px-12 lg:pb-10 lg:pt-10">
        <Outlet />
      </main>
      <BarreDemo />
    </div>
  );
}

export function HorsPerimetre({ role }: { role: 'consultant' | 'manager' }) {
  const loc = useLocation();
  const nav = useNavigate();
  const nom = decodeURIComponent(loc.pathname.split('/').pop() ?? '');
  return (
    <div className="mx-auto max-w-[640px] py-16">
      <div className="carte px-8 py-8">
        <h1 className="titre-h2">{nom} n'est pas dans ce prototype</h1>
        <p className="mt-3 text-corps text-texte-courant">Le cas pratique porte sur le relevé de fin d'année{role === 'manager' ? ' et sa validation' : ''}. Cette partie existe dans le vrai portail, pas ici.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to={role === 'manager' ? '/manager' : '/app'} className="inline-flex items-center justify-center rounded-carte bg-action-primaire px-6 py-3 font-titre text-bouton font-semibold text-texte-inverse hover:bg-action-primaire-survol">
            {role === 'manager' ? 'Retour à la validation' : 'Retour à mon relevé'}
          </Link>
          <button type="button" onClick={() => nav(-1)} className="rounded-carte px-6 py-3 font-titre text-bouton font-semibold text-texte-lien hover:bg-fond-teinte">Page précédente</button>
        </div>
      </div>
    </div>
  );
}
