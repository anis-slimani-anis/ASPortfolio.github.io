import { Frais } from '../domain/model';
import { formatEuros, fraisSubtitle, isAboveCeiling } from '../domain/rules';
import { Tag } from './Pastille';

/** Ligne de frais : icône €, titre, sous-titre, tag fichier, montant. États Complet, Sans justificatif, Au-dessus du plafond. */
export function LigneFrais({ frais, onClick }: { frais: Frais; onClick?: () => void }) {
  const auDessus = isAboveCeiling(frais);
  const contenu = (
    <>
      <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-pastille bg-statut-frais-fond font-titre text-[20px] font-semibold text-statut-frais">€</span>
      <span className="min-w-0 flex-1 basis-[calc(100%-56px)] md:basis-auto">
        <span className="block text-corps font-semibold leading-6 text-texte-principal">{frais.title}</span>
        <span className="block text-petit leading-5 text-texte-secondaire">{fraisSubtitle(frais)}</span>
      </span>
      <span className="flex w-full flex-wrap items-center justify-end gap-2 pl-[52px] md:w-auto md:flex-nowrap md:gap-4 md:pl-0">
        {auDessus && <Tag ton="alerte">Au-dessus du plafond</Tag>}
        {frais.file ? <Tag>{frais.file}</Tag> : <Tag ton="bloquant">Sans justificatif</Tag>}
        <span className="texte-chiffre ml-auto text-right md:ml-0 md:min-w-[108px]">{formatEuros(frais.amount)}</span>
      </span>
    </>
  );
  const cls = 'flex w-full flex-wrap items-center gap-x-4 gap-y-2 rounded-carte bg-fond-surface px-5 py-4 text-left md:flex-nowrap md:px-6 md:py-[21px]';
  if (!onClick) return <div className={cls}>{contenu}</div>;
  return (
    <button type="button" onClick={onClick} className={`${cls} transition-colors hover:bg-gris-50`} aria-label={`${frais.title}, ${formatEuros(frais.amount)}${frais.file ? '' : ', sans justificatif'}. Modifier ce frais`}>
      {contenu}
    </button>
  );
}
