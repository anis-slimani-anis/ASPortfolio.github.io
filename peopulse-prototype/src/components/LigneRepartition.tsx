import { formatDays, RepartitionLine } from '../domain/rules';
import { Tag } from './Pastille';

/** Ligne de répartition : semaine, détail, tag « facture décembre » / « facture janvier », nombre de jours. */
export function LigneRepartition({ ligne }: { ligne: RepartitionLine }) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-carte bg-gris-50 px-[18px] py-[15px]">
      <span className="min-w-0">
        <span className="block text-corps font-semibold text-texte-principal">{ligne.label}</span>
        <span className="block text-petit text-texte-secondaire">{ligne.detail}</span>
        <Tag ton="blanc" className="mt-1.5 md:hidden">{ligne.invoice}</Tag>
      </span>
      <span className="flex shrink-0 items-center gap-3">
        <Tag ton="blanc" className="hidden md:inline-flex">{ligne.invoice}</Tag>
        <span className={`texte-chiffre min-w-[44px] text-right ${ligne.days === 0 ? 'text-texte-secondaire' : ''}`}>
          {formatDays(ligne.days)}
        </span>
      </span>
    </li>
  );
}
