import { IsoDate } from './dates';

export type DemiJournee = 'matin' | 'apres-midi';

/** Une absence. Elle commence le matin ou l'après-midi du premier jour et finit le soir du dernier jour. */
export interface Absence {
  from: IsoDate;
  fromHalf: DemiJournee;
  to: IsoDate;
}

export type TypeFrais = 'transport' | 'hotel' | 'repas';

export interface Frais {
  id: string;
  type: TypeFrais;
  date: IsoDate;
  /** Montant TTC en centimes. */
  amount: number;
  title: string;
  /** Nom du justificatif déposé, absent si rien n'est déposé. */
  file?: string;
  refacture: boolean;
  /** Motif obligatoire au-dessus du plafond. */
  motif?: string;
}

export type DayStatus = 'travaille' | 'demi' | 'absence' | 'ferie' | 'weekend' | 'vide';

export interface DayInfo {
  date: IsoDate;
  status: DayStatus;
  /** Part facturée : 1, 0,5 ou 0. */
  billed: number;
  /** Part d'absence : 1, 0,5 ou 0. */
  absent: number;
}

export interface Releve {
  /** Jours ouvrés déclarés travaillés (pré-remplis depuis la mission). */
  worked: IsoDate[];
  absence: Absence | null;
  frais: Frais[];
}
