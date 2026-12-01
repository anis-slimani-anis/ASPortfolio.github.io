import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { releveFor, Scenario } from '../domain/data';
import { IsoDate } from '../domain/dates';
import { Absence, Frais, Releve } from '../domain/model';

export type Role = 'consultant' | 'manager';
export type LigneDecision = 'a-regarder' | 'acceptee' | 'refusee';

export const DATE_DEPART: IsoDate = '2026-12-18';
export const DATE_RETOUR: IsoDate = '2027-01-04';

export interface AppState {
  role: Role;
  date: IsoDate;
  scenario: Scenario;
  releve: Releve;
  /** Points « À vérifier » confirmés par « Oui, c'est ça ». */
  checked: string[];
  sent51: boolean;
  confirmed5253: boolean;
  manager: { hotel: LigneDecision; motifRefus: string; validated: boolean };
  /** Code participant en mode test (P1…P9), null hors test. */
  testParticipant: string | null;

  setRole: (r: Role) => void;
  setDate: (d: IsoDate) => void;
  reset: (s?: Scenario) => void;
  startTest: (participant: string) => void;
  endTest: () => void;
  declareAbsence: (a: Absence) => void;
  removeAbsence: () => void;
  markWorked: (d: IsoDate) => void;
  saveFrais: (f: Frais) => void;
  removeFrais: (id: string) => void;
  toggleChecked: (id: string, value: boolean) => void;
  sendWeek51: () => void;
  confirmReturn: () => void;
  managerDecide: (d: LigneDecision, motif?: string) => void;
  managerValidate: () => void;
}

const initial = (scenario: Scenario = 'maquette') => ({
  role: 'consultant' as Role,
  date: DATE_DEPART,
  scenario,
  releve: releveFor(scenario),
  checked: [] as string[],
  sent51: false,
  confirmed5253: false,
  manager: { hotel: 'a-regarder' as LigneDecision, motifRefus: '', validated: false },
});

export const useApp = create<AppState>()(
  persist(
    (set) => ({
      ...initial(),
      testParticipant: null,

      setRole: (role) => set({ role }),
      setDate: (date) => set({ date }),
      reset: (s) => set((st) => ({ ...initial(s ?? st.scenario) })),
      startTest: (p) => set({ ...initial('vierge'), testParticipant: p }),
      endTest: () => set({ testParticipant: null }),

      declareAbsence: (absence) =>
        set((st) => ({ releve: { ...st.releve, absence }, checked: [], confirmed5253: false })),
      removeAbsence: () => set((st) => ({ releve: { ...st.releve, absence: null }, checked: [] })),
      markWorked: (d) =>
        set((st) => ({ releve: { ...st.releve, worked: [...new Set([...st.releve.worked, d])].sort() } })),

      saveFrais: (f) =>
        set((st) => {
          const exists = st.releve.frais.some((x) => x.id === f.id);
          const frais = exists ? st.releve.frais.map((x) => (x.id === f.id ? f : x)) : [...st.releve.frais, f];
          return { releve: { ...st.releve, frais }, checked: st.checked.filter((c) => !c.endsWith(f.id)) };
        }),
      removeFrais: (id) => set((st) => ({ releve: { ...st.releve, frais: st.releve.frais.filter((f) => f.id !== id) } })),

      toggleChecked: (id, value) =>
        set((st) => ({ checked: value ? [...new Set([...st.checked, id])] : st.checked.filter((c) => c !== id) })),

      sendWeek51: () => set({ sent51: true }),
      confirmReturn: () => set({ confirmed5253: true }),

      managerDecide: (hotel, motif = '') => set((st) => ({ manager: { ...st.manager, hotel, motifRefus: motif } })),
      managerValidate: () => set((st) => ({ manager: { ...st.manager, validated: true } })),
    }),
    {
      name: 'peopulse-proto-v1',
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
);
