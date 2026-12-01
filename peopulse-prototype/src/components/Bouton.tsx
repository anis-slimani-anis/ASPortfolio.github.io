import { ButtonHTMLAttributes, forwardRef } from 'react';
import { Link, LinkProps } from 'react-router-dom';

export type VarianteBouton = 'primaire' | 'secondaire' | 'fantome';

const styles: Record<VarianteBouton, string> = {
  primaire: 'bg-action-primaire text-texte-inverse hover:bg-action-primaire-survol',
  secondaire: 'bg-action-secondaire text-texte-principal hover:bg-action-secondaire-survol',
  fantome: 'bg-transparent text-texte-lien hover:bg-fond-teinte',
};

const desactive = 'disabled:cursor-not-allowed disabled:bg-action-desactive disabled:text-texte-secondaire';
const fantomeDesactive = 'disabled:cursor-not-allowed disabled:text-texte-secondaire disabled:bg-transparent';

export function classesBouton(variante: VarianteBouton = 'primaire', extra = '') {
  return [
    'inline-flex items-center justify-center gap-2 rounded-carte px-6 py-3 font-titre text-bouton font-semibold transition-colors whitespace-nowrap',
    styles[variante],
    variante === 'fantome' ? fantomeDesactive : desactive,
    extra,
  ].join(' ');
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variante?: VarianteBouton };

/** Bouton : Primaire, Secondaire, Fantôme × Défaut / Survol / Désactivé. Rayon 8, padding 24 × 12. */
export const Bouton = forwardRef<HTMLButtonElement, Props>(function Bouton(
  { variante = 'primaire', className = '', type = 'button', ...rest },
  ref,
) {
  return <button ref={ref} type={type} className={classesBouton(variante, className)} {...rest} />;
});

export function LienBouton({ variante = 'primaire', className = '', ...rest }: LinkProps & { variante?: VarianteBouton }) {
  return <Link className={classesBouton(variante, className)} {...rest} />;
}
