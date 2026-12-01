import { useEffect, useRef, useState } from 'react';
import { Alerte } from '../components/Alerte';
import { BarreRecap } from '../components/BarreRecap';
import { Bouton } from '../components/Bouton';
import { CaseJour } from '../components/CaseJour';
import { LigneFrais } from '../components/LigneFrais';
import { findWeek } from '../domain/calendar';
import { releveFor } from '../domain/data';
import { fraisOfWeek, weekSummary } from '../domain/rules';

const LARGEUR = 904;

/** Aperçu vivant de « Mon relevé », construit avec les vrais composants et la vraie logique. */
export function ApercuReleve() {
  const boite = useRef<HTMLDivElement>(null);
  const [echelle, setEchelle] = useState(0.6);
  const [hauteur, setHauteur] = useState(0);
  const contenu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ro = new ResizeObserver(() => {
      const w = boite.current?.clientWidth ?? LARGEUR;
      const e = Math.min(1, w / LARGEUR);
      setEchelle(e);
      setHauteur((contenu.current?.offsetHeight ?? 0) * e);
    });
    if (boite.current) ro.observe(boite.current);
    return () => ro.disconnect();
  }, []);

  const r = releveFor('maquette');
  const w = findWeek(51);
  const s = weekSummary(r, w);
  const frais = fraisOfWeek(r, w);

  return (
    <div ref={boite} className="w-full overflow-hidden rounded-carte" style={{ height: hauteur || undefined }} aria-hidden="true">
      <div
        ref={contenu}
        // inert : l'aperçu se regarde, il ne se clique pas
        {...{ inert: '' }}
        className="origin-top-left bg-fond-page p-8"
        style={{ width: LARGEUR, transform: `scale(${echelle})` }}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="titre-h1">Semaine 51</p>
            <p className="mt-1.5 text-corps text-texte-secondaire">Du 14 au 20 décembre. À envoyer vendredi 18.</p>
          </div>
          <Bouton variante="secondaire" tabIndex={-1}>Déclarer une absence</Bouton>
        </div>
        <Alerte className="mt-6" type="info" titre="Absente du vendredi 18 après-midi au 3 janvier">Les semaines 52 et 53 sont déjà remplies.</Alerte>
        <div className="mt-6 grid grid-cols-5 gap-3">
          {s.days.slice(0, 5).map((d) => (
            <CaseJour key={d.date} date={d.date} status={d.status} compactSurMobile={false} frais={frais.filter((f) => f.date === d.date).length} />
          ))}
        </div>
        <div className="mt-6 flex flex-col gap-3">
          {frais.map((f) => <LigneFrais key={f.id} frais={f} />)}
        </div>
        <div className="mt-6 [&>section>div]:rounded-carte">
          <BarreRecap factures={s.billed} absence={s.absent} frais={s.frais} action={<Bouton tabIndex={-1}>Vérifier et envoyer</Bouton>} flottante={false} />
        </div>
      </div>
    </div>
  );
}
