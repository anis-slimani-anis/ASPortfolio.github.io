import { useEffect, useMemo, useState } from 'react';
import { Bouton } from '../../components/Bouton';
import { ChampListe } from '../../components/Champ';
import { Modale } from '../../components/Fenetre';
import { LigneRepartition } from '../../components/LigneRepartition';
import { Segment } from '../../components/Segment';
import { addDays, capitalize, dayNumber, IsoDate, longDate, monthName } from '../../domain/dates';
import { Absence, DemiJournee } from '../../domain/model';
import { formatDays, holidaysIn, returnDate, splitAbsence, totalAbsence, validateAbsence } from '../../domain/rules';
import { useApp } from '../../store/useApp';
import { tracker } from '../../test/tracker';

const PREMIER = '2026-12-14';
const DERNIER = '2027-01-17';
const jours = (from: IsoDate, to: IsoDate) => {
  const out: IsoDate[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
};

export function ModaleAbsence({ debut, onClose }: { debut?: IsoDate; onClose: () => void }) {
  const { releve, declareAbsence, removeAbsence, date } = useApp();
  const existante = releve.absence;
  const [from, setFrom] = useState<IsoDate>(existante?.from ?? debut ?? date);
  const [fromHalf, setFromHalf] = useState<DemiJournee>(existante?.fromHalf ?? 'matin');
  const [to, setTo] = useState<IsoDate>(existante?.to ?? '');
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    tracker.push('absence');
    return () => tracker.pop('absence');
  }, []);

  const absence: Absence | null = to && to >= from ? { from, fromHalf, to } : null;
  const lignes = useMemo(() => (absence ? splitAbsence(absence) : []), [absence?.from, absence?.fromHalf, absence?.to]);
  const feries = absence ? holidaysIn(absence) : [];

  const poser = () => {
    const err = validateAbsence({ from, fromHalf, to });
    if (err) {
      setErreur(err);
      tracker.inputError();
      return;
    }
    declareAbsence({ from, fromHalf, to });
    onClose();
  };

  const ferieTxt = feries.length
    ? `${feries.map((f) => `le ${dayNumber(f)} ${monthName(f)}`).join(' et ').replace(/^le/, 'Le')} ${feries.length > 1 ? 'sont fériés : ils ne comptent pas.' : 'est férié : il ne compte pas.'}`
    : 'Aucun jour férié dans cette période.';

  return (
    <Modale
      titre="Déclarer une absence"
      sousTitre="Choisissez les dates, on répartit les jours."
      onClose={onClose}
      pied={
        <>
          {existante && (
            <Bouton variante="fantome" className="mr-auto" onClick={() => { removeAbsence(); onClose(); }}>Retirer l'absence</Bouton>
          )}
          <Bouton variante="fantome" onClick={onClose}>Annuler</Bouton>
          <Bouton onClick={poser}>Poser l'absence</Bouton>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-5">
        <div className="flex flex-col gap-3">
          <ChampListe libelle="Du" value={from} data-autofocus onChange={(e) => { setFrom(e.target.value); if (to && to < e.target.value) setTo(''); }}>
            {jours(PREMIER, DERNIER).map((d) => <option key={d} value={d}>{capitalize(longDate(d))}</option>)}
          </ChampListe>
          <Segment
            libelle={`L'absence commence le ${longDate(from)}`}
            libelleVisible={false}
            valeur={fromHalf}
            onChange={setFromHalf}
            options={[{ valeur: 'matin', libelle: 'Matin' }, { valeur: 'apres-midi', libelle: 'Après-midi' }]}
          />
        </div>
        <ChampListe
          libelle="Au"
          value={to}
          erreur={erreur}
          aide={absence ? `Retour le ${longDate(returnDate(absence))}` : 'Le dernier jour de votre absence.'}
          onChange={(e) => { setTo(e.target.value); setErreur(null); }}
        >
          <option value="" disabled>Choisissez le dernier jour</option>
          {jours(from, DERNIER).map((d) => <option key={d} value={d}>{capitalize(longDate(d))}</option>)}
        </ChampListe>
      </div>

      <section aria-labelledby="repartition" className="mt-8">
        <h3 id="repartition" className="titre-h3">Comment ça se répartit</h3>
        <div aria-live="polite">
          {absence ? (
            <>
              <ul className="mt-3 flex flex-col gap-2">
                {lignes.map((l) => <LigneRepartition key={`${l.week}-${l.month}`} ligne={l} />)}
              </ul>
              <div className="mt-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-corps font-semibold text-texte-principal">Total non facturé</p>
                  <p className="text-petit text-texte-secondaire">{ferieTxt}</p>
                </div>
                <p className="texte-chiffre whitespace-nowrap text-[28px] leading-9">{formatDays(totalAbsence(absence), totalAbsence(absence) > 1 ? 'jours' : 'jour')}</p>
              </div>
            </>
          ) : (
            <p className="mt-3 rounded-carte bg-gris-50 px-[18px] py-4 text-petit text-texte-secondaire">Choisissez le dernier jour : la répartition par semaine et par facture s'affiche ici.</p>
          )}
        </div>
      </section>
    </Modale>
  );
}
