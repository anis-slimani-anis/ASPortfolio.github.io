import { ReactNode } from 'react';
import { IconeCoche } from './Icones';

export type TypeAlerte = 'bloquant' | 'alerte' | 'info' | 'succes';

const conf: Record<TypeAlerte, { fond: string; icone: string; signe: ReactNode; role: 'alert' | 'status' | undefined }> = {
  bloquant: { fond: 'bg-retour-bloquant-fond', icone: 'bg-retour-bloquant', signe: '!', role: undefined },
  alerte: { fond: 'bg-retour-alerte-fond', icone: 'bg-retour-alerte', signe: '!', role: undefined },
  info: { fond: 'bg-retour-info-fond', icone: 'bg-retour-info', signe: 'i', role: undefined },
  succes: { fond: 'bg-retour-succes-fond', icone: 'bg-retour-succes', signe: <IconeCoche />, role: 'status' },
};

const nomType: Record<TypeAlerte, string> = { bloquant: 'Bloquant', alerte: 'À vérifier', info: 'Information', succes: 'C\'est fait' };

/** Alerte : fond teinté, icône colorée, titre en Corps fort, texte en Petit. Pas de barre sur le côté. */
export function Alerte({
  type, titre, children, action, annonce = false, className = '', id,
}: {
  type: TypeAlerte; titre: ReactNode; children?: ReactNode; action?: ReactNode; annonce?: boolean; className?: string; id?: string;
}) {
  const c = conf[type];
  return (
    <div
      id={id}
      role={annonce ? (type === 'bloquant' ? 'alert' : 'status') : c.role}
      className={`flex flex-col gap-3 rounded-carte px-5 py-[17px] md:flex-row md:items-center ${c.fond} ${className}`}
    >
      <div className="flex min-w-0 flex-1 gap-3.5">
        <span aria-hidden className={`mt-[1px] flex h-6 w-6 shrink-0 items-center justify-center rounded-pastille font-titre text-[14px] font-semibold text-texte-inverse ${c.icone}`}>
          {c.signe}
        </span>
        <div className="min-w-0">
          <p className="text-corps font-semibold text-texte-principal">
            <span className="sr-only">{nomType[type]} : </span>
            {titre}
          </p>
          {children && <div className="text-petit text-texte-courant">{children}</div>}
        </div>
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2 pl-[38px] md:pl-0">{action}</div>}
    </div>
  );
}
