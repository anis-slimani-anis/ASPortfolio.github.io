export type StatutPastille =
  | 'travaille' | 'absence' | 'ferie' | 'demi' | 'frais' | 'weekend'
  | 'brouillon' | 'envoye' | 'valide' | 'a-corriger' | 'a-valider' | 'a-completer' | 'bloquant';

const conf: Record<StatutPastille, { label: string; dot: string; fond: string; texte: string }> = {
  travaille: { label: 'Travaillé', dot: 'bg-statut-travaille', fond: 'bg-statut-travaille-fond', texte: 'text-statut-travaille-texte' },
  absence: { label: 'Absence', dot: 'bg-statut-absence', fond: 'bg-statut-absence-fond', texte: 'text-statut-absence-texte' },
  ferie: { label: 'Férié', dot: 'bg-statut-ferie', fond: 'bg-statut-ferie-fond', texte: 'text-statut-ferie-texte' },
  demi: { label: 'Demi-journée', dot: 'bg-statut-absence', fond: 'bg-statut-absence-fond', texte: 'text-statut-absence-texte' },
  frais: { label: 'Frais', dot: 'bg-statut-frais', fond: 'bg-statut-frais-fond', texte: 'text-statut-frais-texte' },
  weekend: { label: 'Week-end', dot: 'bg-bordure-forte', fond: 'bg-statut-neutre-fond', texte: 'text-statut-neutre-texte' },
  brouillon: { label: 'Brouillon', dot: 'bg-bordure-forte', fond: 'bg-statut-neutre-fond', texte: 'text-statut-neutre-texte' },
  'a-valider': { label: 'À valider', dot: 'bg-bordure-forte', fond: 'bg-statut-neutre-fond', texte: 'text-statut-neutre-texte' },
  envoye: { label: 'Envoyé', dot: 'bg-statut-frais', fond: 'bg-statut-frais-fond', texte: 'text-statut-frais-texte' },
  valide: { label: 'Validé', dot: 'bg-statut-travaille', fond: 'bg-statut-travaille-fond', texte: 'text-statut-travaille-texte' },
  'a-corriger': { label: 'À corriger', dot: 'bg-retour-bloquant', fond: 'bg-retour-bloquant-fond', texte: 'text-[#A3221A]' },
  'a-completer': { label: 'À compléter', dot: 'bg-action-primaire', fond: 'bg-fond-teinte', texte: 'text-texte-lien' },
  bloquant: { label: 'Bloquant', dot: 'bg-retour-bloquant', fond: 'bg-retour-bloquant-fond', texte: 'text-[#A3221A]' },
};

/** Pastille de statut : point coloré + libellé, fond teinté, rayon 4. */
export function Pastille({ statut, children, className = '' }: { statut: StatutPastille; children?: React.ReactNode; className?: string }) {
  const c = conf[statut];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-pastille px-2.5 py-1 text-libelle font-medium ${c.fond} ${c.texte} ${className}`}>
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      {children ?? c.label}
    </span>
  );
}

/** Petit tag (fichier, facture). */
export function Tag({ children, ton = 'neutre', className = '' }: { children: React.ReactNode; ton?: 'neutre' | 'teinte' | 'blanc' | 'bloquant' | 'alerte'; className?: string }) {
  const t = {
    neutre: 'bg-fond-page text-texte-secondaire',
    teinte: 'bg-fond-teinte text-texte-courant',
    blanc: 'bg-fond-surface text-texte-courant',
    bloquant: 'bg-retour-bloquant-fond text-[#A3221A]',
    alerte: 'bg-retour-alerte-fond text-[#7A4F08]',
  }[ton];
  return <span className={`inline-flex shrink-0 items-center rounded-pastille px-2.5 py-1 text-libelle font-normal ${t} ${className}`}>{children}</span>;
}
