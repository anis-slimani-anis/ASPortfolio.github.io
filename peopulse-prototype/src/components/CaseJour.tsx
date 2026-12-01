import { forwardRef, ReactNode } from 'react';
import { shortDay } from '../domain/dates';
import { DayStatus } from '../domain/model';

export interface CaseJourProps {
  date: string;
  status: DayStatus;
  /** Nombre de frais posés ce jour. */
  frais?: number;
  justificatifManquant?: boolean;
  onClick?: () => void;
  ariaExpanded?: boolean;
  children?: ReactNode;
  /** Sous 768 px : liste compacte, jour à gauche, valeur à droite. */
  compactSurMobile?: boolean;
}

const valeur: Record<DayStatus, { texte: string; couleur: string }> = {
  travaille: { texte: '1 j', couleur: 'text-texte-principal' },
  demi: { texte: '½ j', couleur: 'text-texte-principal' },
  absence: { texte: 'Absence', couleur: 'text-statut-absence-texte' },
  ferie: { texte: 'Férié', couleur: 'text-statut-ferie' },
  weekend: { texte: 'Week-end', couleur: 'text-texte-secondaire' },
  vide: { texte: 'À compléter', couleur: 'text-action-primaire' },
};

const nomLong: Record<DayStatus, string> = {
  travaille: '1 jour travaillé', demi: 'demi-journée travaillée', absence: 'absence', ferie: 'férié',
  weekend: 'week-end', vide: 'à compléter',
};

/** Case jour : blanche, sans bordure, rayon 8, hauteur 124. Le statut se lit par la couleur du texte. */
export const CaseJour = forwardRef<HTMLButtonElement, CaseJourProps>(function CaseJour(
  { date, status, frais = 0, justificatifManquant, onClick, ariaExpanded, children, compactSurMobile = true },
  ref,
) {
  const v = valeur[status];
  const fraisTxt = frais > 0 ? ` · ${frais} frais` : '';
  const fond = status === 'weekend' ? 'bg-gris-50' : 'bg-fond-surface';
  const layout = compactSurMobile
    ? 'flex items-center justify-between gap-3 px-4 py-3 md:block md:min-h-[124px] md:px-3 md:py-[14px] xl:px-4'
    : 'block min-h-[124px] px-4 py-[14px]';

  const contenu = (
    <>
      <span className="block text-libelle font-normal text-texte-secondaire">{shortDay(date)}</span>
      <span className="flex flex-col items-end text-right md:mt-1.5 md:items-start md:text-left">
        <span className={`text-corps font-semibold ${v.couleur}`}>{v.texte}{fraisTxt}</span>
        {status === 'demi' && <span className="text-petit text-statut-absence-texte md:mt-1.5">Après-midi absente</span>}
        {justificatifManquant && <span className="text-petit font-medium text-retour-bloquant md:mt-1.5">Justificatif manquant</span>}
      </span>
    </>
  );

  const label = `${shortDay(date)} : ${nomLong[status]}${frais ? `, ${frais} frais` : ''}${justificatifManquant ? ', justificatif manquant' : ''}`;

  if (onClick) {
    return (
      <div className="relative h-full">
        <button
          ref={ref}
          type="button"
          onClick={onClick}
          aria-haspopup="menu"
          aria-expanded={ariaExpanded}
          aria-label={`${label}. Choisir le statut`}
          className={`h-full w-full rounded-carte text-left transition-colors hover:bg-fond-teinte md:!flex md:flex-col md:justify-start ${fond} ${layout}`}
        >
          {contenu}
        </button>
        {children}
      </div>
    );
  }
  return (
    <div className={`h-full rounded-carte ${fond} ${layout}`} aria-label={label} role="group">
      {contenu}
    </div>
  );
});
