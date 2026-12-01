import { useEffect, useState } from 'react';
import { Bouton } from '../../components/Bouton';
import { CaseACocher } from '../../components/CaseACocher';
import { Champ, ChampListe, ChampTexteLong } from '../../components/Champ';
import { Alerte } from '../../components/Alerte';
import { Panneau } from '../../components/Fenetre';
import { Justificatif } from '../../components/Justificatif';
import { Segment } from '../../components/Segment';
import { WeekRef } from '../../domain/calendar';
import { capitalize, IsoDate, longDate } from '../../domain/dates';
import { Frais, TypeFrais } from '../../domain/model';
import { CONTRAT, defaultFraisTitle, formatEuros, isAboveCeiling, parseEuros } from '../../domain/rules';
import { useApp } from '../../store/useApp';
import { tracker } from '../../test/tracker';

const EXEMPLES: Record<TypeFrais, string> = { transport: 'billet-train.pdf', hotel: 'facture-hotel.pdf', repas: 'ticket-repas.pdf' };

export function PanneauFrais({ semaine, fraisId, onClose }: { semaine: WeekRef; fraisId?: string; onClose: () => void }) {
  const { releve, saveFrais, removeFrais } = useApp();
  const existant = releve.frais.find((f) => f.id === fraisId);
  const joursOuvres = semaine.days.slice(0, 5);

  const [type, setType] = useState<TypeFrais>(existant?.type ?? 'transport');
  const [jour, setJour] = useState<IsoDate>(existant?.date ?? (joursOuvres.includes('2026-12-16') ? '2026-12-16' : joursOuvres[0]));
  const [montant, setMontant] = useState(existant ? (existant.amount / 100).toFixed(2).replace('.', ',') : '');
  const [motif, setMotif] = useState(existant?.motif ?? '');
  const [fichier, setFichier] = useState<string | undefined>(existant?.file);
  const [refacture, setRefacture] = useState(existant?.refacture ?? true);
  const [tente, setTente] = useState(false);

  useEffect(() => {
    tracker.push('frais');
    return () => tracker.pop('frais');
  }, []);

  const cents = parseEuros(montant);
  const auDessus = cents !== null && isAboveCeiling({ type, amount: cents });
  const erreurMontant = tente && cents === null ? 'Indiquez un montant, par exemple 89,00.' : tente && cents === 0 ? 'Le montant ne peut pas être nul.' : null;
  const erreurMotif = tente && auDessus && !motif.trim() ? 'Dites pourquoi, en une phrase.' : null;
  const manqueFichier = tente && !fichier;

  const ajouter = () => {
    setTente(true);
    const ko = cents === null || cents === 0 || (auDessus && !motif.trim()) || !fichier;
    if (ko) {
      tracker.inputError();
      return;
    }
    const f: Frais = {
      id: existant?.id ?? `f-${Date.now()}`,
      type,
      date: jour,
      amount: cents!,
      title: defaultFraisTitle(type),
      file: fichier,
      refacture,
      motif: auDessus ? motif.trim() : undefined,
    };
    saveFrais(f);
    onClose();
  };

  return (
    <Panneau
      titre={existant ? 'Modifier le frais' : 'Ajouter un frais'}
      sousTitre={`${capitalize(longDate(jour))}, à Lyon.`}
      onClose={onClose}
      pied={
        <>
          {existant && <Bouton variante="fantome" className="mr-auto" onClick={() => { removeFrais(existant.id); onClose(); }}>Supprimer</Bouton>}
          <Bouton variante="fantome" onClick={onClose}>Annuler</Bouton>
          <Bouton onClick={ajouter}>{existant ? 'Enregistrer' : 'Ajouter le frais'}</Bouton>
        </>
      }
    >
      <form className="flex flex-col gap-6" onSubmit={(e) => { e.preventDefault(); ajouter(); }} noValidate>
        <Segment
          libelle="Type de frais"
          valeur={type}
          onChange={setType}
          options={[{ valeur: 'transport', libelle: 'Transport' }, { valeur: 'hotel', libelle: 'Hôtel' }, { valeur: 'repas', libelle: 'Repas' }]}
        />
        <ChampListe libelle="Jour" value={jour} onChange={(e) => setJour(e.target.value)}>
          {joursOuvres.map((d) => <option key={d} value={d}>{capitalize(longDate(d))}</option>)}
        </ChampListe>
        <Champ
          libelle="Montant TTC"
          inputMode="decimal"
          placeholder="0,00 €"
          value={montant}
          onChange={(e) => setMontant(e.target.value)}
          onBlur={() => cents !== null && setMontant((cents / 100).toFixed(2).replace('.', ',') + ' €')}
          erreur={erreurMontant}
          aide={type === 'hotel' ? `Hôtel : ${formatEuros(CONTRAT.plafondHotelParNuit, false)} la nuit au maximum.` : 'Le montant payé, taxes comprises.'}
        />
        {auDessus && (
          <Alerte type="alerte" annonce titre="Frais au-dessus du plafond">Vous pouvez l'envoyer. Dites simplement pourquoi.</Alerte>
        )}
        {auDessus && (
          <ChampTexteLong libelle="Pourquoi ?" rows={2} value={motif} onChange={(e) => setMotif(e.target.value)} erreur={erreurMotif} placeholder="Par exemple : seul hôtel libre près du client." />
        )}
        <Justificatif fichier={fichier} onChange={setFichier} manquant={manqueFichier} exemple={EXEMPLES[type]} />
        <CaseACocher libelle="Refacturé au client" coche={refacture} onChange={setRefacture} />
        <button type="submit" hidden aria-hidden tabIndex={-1} />
      </form>
    </Panneau>
  );
}
