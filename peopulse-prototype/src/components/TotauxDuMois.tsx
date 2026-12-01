import { monthLabel } from '../domain/dates';
import { formatDays, formatEuros, MonthTotals } from '../domain/rules';

/** Totaux du mois : Jours facturés, Absence (non facturée), Fériés, Frais refacturés. */
export function TotauxDuMois({ totaux, className = '' }: { totaux: MonthTotals; className?: string }) {
  const lignes = [
    ['Jours facturés', formatDays(totaux.billed)],
    ['Absence (non facturée)', formatDays(totaux.absent)],
    ['Fériés', formatDays(totaux.holidays)],
    ['Frais refacturés', formatEuros(totaux.fraisRefactures)],
  ];
  return (
    <div className={`carte px-6 pb-6 pt-6 ${className}`}>
      <h3 className="titre-h3">{monthLabel(totaux.month)}</h3>
      <dl className="mt-3">
        {lignes.map(([l, v]) => (
          <div key={l} className="flex items-center justify-between gap-4 py-2">
            <dt className="text-corps text-texte-secondaire">{l}</dt>
            <dd className="texte-chiffre whitespace-nowrap">{v}</dd>
          </div>
        ))}
      </dl>
      {totaux.emptyDays > 0 && (
        <p className="mt-2 text-petit text-texte-lien">{totaux.emptyDays} jour{totaux.emptyDays > 1 ? 's' : ''} encore à compléter</p>
      )}
    </div>
  );
}
