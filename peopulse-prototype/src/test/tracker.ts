import { getResultStore, TestSession } from './resultStore';

const CURRENT = 'peopulse-test-current';

/**
 * Enregistre les mesures d'une session de test. Tout reste anonyme : un code participant,
 * des temps, des clics. Aucune saisie libre n'est enregistrée hors questionnaire final.
 */
class Tracker {
  private session: TestSession | null = null;
  private stack: string[] = [];
  private since = 0;
  private blockerIds = new Set<string>();

  constructor() {
    try {
      const raw = localStorage.getItem(CURRENT);
      if (raw) {
        this.session = JSON.parse(raw);
        this.since = Date.now();
      }
    } catch {
      this.session = null;
    }
  }

  get active() {
    return this.session !== null && !this.session.endedAt;
  }

  get current() {
    return this.session;
  }

  start(participant: string) {
    this.session = {
      id: `${participant}-${Date.now()}`,
      participant,
      startedAt: new Date().toISOString(),
      steps: {},
      clicks: {},
      success: null,
      firstTry: null,
      sendAttempts: 0,
      blockersSeen: 0,
      backs: 0,
      inputErrors: 0,
    };
    this.stack = [];
    this.blockerIds.clear();
    this.since = Date.now();
    this.persist();
  }

  private screen() {
    return this.stack[this.stack.length - 1] ?? 'releve';
  }

  private flush() {
    if (!this.active) return;
    const now = Date.now();
    const s = this.screen();
    this.session!.steps[s] = (this.session!.steps[s] ?? 0) + (now - this.since);
    this.since = now;
  }

  /** Écran principal (remplace la pile). */
  page(name: string) {
    if (!this.active) return;
    this.flush();
    this.stack = [name];
    this.persist();
  }

  /** Fenêtre ouverte par-dessus (modale, panneau). */
  push(name: string) {
    if (!this.active) return;
    this.flush();
    this.stack.push(name);
  }

  pop(name: string) {
    if (!this.active) return;
    this.flush();
    if (this.screen() === name) this.stack.pop();
    this.persist();
  }

  click() {
    if (!this.active) return;
    const s = this.screen();
    this.session!.clicks[s] = (this.session!.clicks[s] ?? 0) + 1;
    this.persist();
  }

  back() {
    if (!this.active) return;
    this.session!.backs += 1;
    this.persist();
  }

  inputError() {
    if (!this.active) return;
    this.session!.inputErrors += 1;
    this.persist();
  }

  recapSeen(blockingIds: string[]) {
    if (!this.active) return;
    if (this.session!.firstTry === null) this.session!.firstTry = blockingIds.length === 0;
    blockingIds.forEach((id) => this.blockerIds.add(`${id}`));
    this.session!.blockersSeen = Math.max(this.session!.blockersSeen, this.blockerIds.size);
    this.persist();
  }

  sendAttempt() {
    if (!this.active) return;
    this.session!.sendAttempts += 1;
    this.persist();
  }

  /** Fin de la tâche : on fige les temps. Le questionnaire vient ensuite. */
  finishTask(success: boolean) {
    if (!this.active) return;
    this.flush();
    const s = this.session!;
    s.success = success;
    s.endedAt = new Date().toISOString();
    s.totalMs = Date.parse(s.endedAt) - Date.parse(s.startedAt);
    this.persist();
    void getResultStore().save(s);
  }

  async answer(answers: NonNullable<TestSession['answers']>) {
    if (!this.session) return;
    this.session.answers = answers;
    await getResultStore().save(this.session);
    this.session = null;
    localStorage.removeItem(CURRENT);
  }

  private persist() {
    try {
      if (this.session) localStorage.setItem(CURRENT, JSON.stringify(this.session));
    } catch {
      /* stockage indisponible : le test continue sans sauvegarde */
    }
  }
}

export const tracker = new Tracker();
