/** Une session de test utilisateur. Le participant n'est identifié que par un code (P1…P9). */
export interface TestSession {
  id: string;
  participant: string;
  startedAt: string;
  endedAt?: string;
  totalMs?: number;
  /** Temps passé par étape (écran), en millisecondes. */
  steps: Record<string, number>;
  /** Clics sur les éléments interactifs, par écran. */
  clicks: Record<string, number>;
  /** Réussite de la tâche : absence juste, deux frais justifiés, semaine 51 envoyée. */
  success: boolean | null;
  /** Rien ne bloquait à la première ouverture du récap. */
  firstTry: boolean | null;
  sendAttempts: number;
  /** Nombre de points bloquants différents vus dans le récap. */
  blockersSeen: number;
  backs: number;
  inputErrors: number;
  answers?: { ease: number | null; surprise: string; missing: string };
}

/**
 * Point d'extension : aujourd'hui les résultats restent dans ce navigateur.
 * Pour brancher un vrai stockage (API, Supabase…), il suffit d'écrire une autre
 * implémentation de cette interface et de la passer à `setResultStore`.
 */
export interface ResultStore {
  list(): Promise<TestSession[]>;
  save(session: TestSession): Promise<void>;
  clear(): Promise<void>;
}

const KEY = 'peopulse-test-sessions';

export class LocalResultStore implements ResultStore {
  async list() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '[]') as TestSession[];
    } catch {
      return [];
    }
  }
  async save(session: TestSession) {
    const all = (await this.list()).filter((s) => s.id !== session.id);
    all.push(session);
    localStorage.setItem(KEY, JSON.stringify(all));
  }
  async clear() {
    localStorage.removeItem(KEY);
  }
}

let store: ResultStore = new LocalResultStore();
export const getResultStore = () => store;
export const setResultStore = (s: ResultStore) => {
  store = s;
};

export const STEP_LABELS: Record<string, string> = {
  releve: 'Mon relevé',
  absence: 'Déclarer une absence',
  frais: 'Ajouter un frais',
  recap: 'Récap avant envoi',
};

export function toCsv(sessions: TestSession[]): string {
  const steps = Object.keys(STEP_LABELS);
  const header = [
    'participant', 'debut', 'fin', 'temps_total_s', 'reussite', 'premier_coup', 'tentatives_envoi',
    'blocages_vus', 'retours_arriere', 'erreurs_saisie', 'clics_total',
    ...steps.map((s) => `temps_${s}_s`), ...steps.map((s) => `clics_${s}`),
    'facilite_1_7', 'surpris', 'manquait',
  ];
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[";\n,]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = sessions.map((s) => [
    s.participant, s.startedAt, s.endedAt ?? '', s.totalMs ? Math.round(s.totalMs / 1000) : '',
    s.success === null ? '' : s.success ? 'oui' : 'non',
    s.firstTry === null ? '' : s.firstTry ? 'oui' : 'non',
    s.sendAttempts, s.blockersSeen, s.backs, s.inputErrors,
    Object.values(s.clicks).reduce((a, b) => a + b, 0),
    ...steps.map((k) => Math.round((s.steps[k] ?? 0) / 1000)),
    ...steps.map((k) => s.clicks[k] ?? 0),
    s.answers?.ease ?? '', s.answers?.surprise ?? '', s.answers?.missing ?? '',
  ].map(esc).join(','));
  return [header.join(','), ...rows].join('\n');
}
