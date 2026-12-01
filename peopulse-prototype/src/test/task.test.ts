import { describe, expect, it } from 'vitest';
import { releveFor } from '../domain/data';
import { evaluateTask } from './task';
import { toCsv } from './resultStore';

describe('mission du test', () => {
  it('est réussie avec la maquette', () => expect(evaluateTask(releveFor('maquette'))).toBe(true));
  it('échoue si rien n\'est saisi', () => expect(evaluateTask(releveFor('vierge'))).toBe(false));
  it("échoue si l'absence commence le matin", () => {
    const r = releveFor('maquette');
    r.absence = { ...r.absence!, fromHalf: 'matin' };
    expect(evaluateTask(r)).toBe(false);
  });
  it('exporte un CSV avec une ligne par session', () => {
    const csv = toCsv([{ id: 'x', participant: 'P1', startedAt: 'a', steps: { releve: 3000 }, clicks: { releve: 4 }, success: true, firstTry: false, sendAttempts: 1, blockersSeen: 2, backs: 1, inputErrors: 0, answers: { ease: 6, surprise: 'Le "récap", vraiment', missing: '' } }]);
    const [head, row] = csv.split('\n');
    expect(head.startsWith('participant,')).toBe(true);
    expect(row).toContain('P1');
    expect(row).toContain('"Le ""récap"", vraiment"');
  });
});
