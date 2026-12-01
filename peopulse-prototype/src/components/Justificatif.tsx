import { DragEvent, useId, useRef, useState } from 'react';

/**
 * Justificatif : Vide (pointillés), Déposé (nom du fichier + « Remplacer »), Manquant (pointillés rouges, fond rouge clair).
 * Le fichier n'est jamais envoyé : on garde seulement son nom (prototype).
 */
export function Justificatif({
  fichier, onChange, manquant, exemple,
}: { fichier?: string; onChange: (nom: string | undefined) => void; manquant?: boolean; exemple?: string }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [survol, setSurvol] = useState(false);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setSurvol(false);
    const f = e.dataTransfer.files?.[0];
    if (f) onChange(f.name);
  };

  const titre = <span id={`${id}-titre`} className="text-libelle text-texte-principal">Justificatif (obligatoire)</span>;

  if (fichier) {
    return (
      <div className="flex flex-col gap-2">
        {titre}
        <div className="flex items-center justify-between gap-3 rounded-carte bg-fond-page px-4 py-3.5">
          <span className="flex min-w-0 items-center gap-3">
            <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pastille bg-statut-frais-fond text-libelle font-semibold text-statut-frais-texte">PDF</span>
            <span className="truncate text-corps font-semibold text-texte-principal">{fichier}</span>
          </span>
          <button type="button" onClick={() => input.current?.click()} className="rounded-option px-2 py-1 font-titre text-bouton font-semibold text-texte-lien hover:bg-fond-teinte">
            Remplacer<span className="sr-only"> le justificatif {fichier}</span>
          </button>
        </div>
        <input ref={input} type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => e.target.files?.[0] && onChange(e.target.files[0].name)} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {titre}
      <div
        onDragOver={(e) => { e.preventDefault(); setSurvol(true); }}
        onDragLeave={() => setSurvol(false)}
        onDrop={onDrop}
        className={`flex flex-col items-center gap-1 rounded-carte border-2 border-dashed px-4 py-6 text-center transition-colors ${
          manquant ? 'border-retour-bloquant bg-retour-bloquant-fond' : survol ? 'border-action-primaire bg-fond-teinte' : 'border-bordure-forte bg-fond-page'
        }`}
      >
        <label htmlFor={id} className="cursor-pointer">
          <span className="block text-corps font-semibold text-texte-principal">Déposez le justificatif ici</span>
          <span className="block text-petit text-texte-secondaire">ou <span className="text-texte-lien underline">parcourir vos fichiers</span> · PDF, JPG</span>
        </label>
        <input
          id={id}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          className="sr-only"
          aria-describedby={manquant ? `${id}-err` : undefined}
          onChange={(e) => e.target.files?.[0] && onChange(e.target.files[0].name)}
        />
        {exemple && (
          <button type="button" onClick={() => onChange(exemple)} className="mt-2 rounded-option px-2 py-1 text-libelle text-texte-lien underline hover:bg-fond-teinte">
            Pas de fichier sous la main ? Utiliser l'exemple « {exemple} »
          </button>
        )}
      </div>
      {manquant && <p id={`${id}-err`} className="text-libelle font-medium text-retour-bloquant">Le justificatif est obligatoire.</p>}
    </div>
  );
}
