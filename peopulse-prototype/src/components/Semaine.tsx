import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pastille, StatutPastille } from './Pastille';

export type EtatSemaine = 'validee' | 'en-cours' | 'pre-remplie' | 'a-corriger' | 'normale';

/** Ligne de liste « Semaine » : titre, dates, pastille. États Validée, En cours (fond teinte), Pré-remplie, À corriger. */
export function Semaine({
  titre, sousTitre, statut, libelleStatut, etat = 'normale', to, actif,
}: {
  titre: string; sousTitre: ReactNode; statut: StatutPastille; libelleStatut?: string; etat?: EtatSemaine; to?: string; actif?: boolean;
}) {
  const fond = etat === 'en-cours' ? 'bg-fond-teinte' : 'bg-fond-surface';
  const contenu = (
    <>
      <span className="min-w-0">
        <span className="block text-corps font-semibold text-texte-principal">{titre}</span>
        <span className="block text-petit text-texte-secondaire">{sousTitre}</span>
      </span>
      <Pastille statut={statut}>{libelleStatut}</Pastille>
    </>
  );
  const cls = `flex min-h-[82px] items-center justify-between gap-3 rounded-carte px-5 py-4 ${fond}`;
  if (!to) return <div className={cls}>{contenu}</div>;
  return (
    <Link to={to} aria-current={actif ? 'page' : undefined} className={`${cls} transition-colors ${etat === 'en-cours' ? '' : 'hover:bg-gris-50'}`}>
      {contenu}
    </Link>
  );
}
