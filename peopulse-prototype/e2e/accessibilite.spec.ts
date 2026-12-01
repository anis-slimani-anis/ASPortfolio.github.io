import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { ouvrirMaquette, propre } from './aides';

const pages: { nom: string; aller: (p: import('@playwright/test').Page) => Promise<void> }[] = [
  { nom: 'accueil', aller: async (p) => { await propre(p); await p.goto('#/'); } },
  { nom: 'mon relevé', aller: (p) => ouvrirMaquette(p) },
  { nom: 'absence', aller: async (p) => { await ouvrirMaquette(p); await p.getByRole('button', { name: 'Déclarer une absence' }).click(); } },
  { nom: 'frais', aller: async (p) => { await ouvrirMaquette(p); await p.getByRole('button', { name: '+ Ajouter un frais' }).click(); } },
  { nom: 'récap', aller: (p) => ouvrirMaquette(p, '/app/recap') },
  { nom: 'manager', aller: (p) => ouvrirMaquette(p, '/manager') },
  { nom: 'retour', aller: (p) => ouvrirMaquette(p, '/app?date=2027-01-04') },
  { nom: 'test', aller: async (p) => { await propre(p); await p.goto('#/test'); } },
  { nom: 'résultats', aller: async (p) => { await propre(p); await p.goto('#/test/resultats'); } },
];

for (const { nom, aller } of pages) {
  test(`axe : ${nom}`, async ({ page }) => {
    await aller(page);
    await page.waitForTimeout(400);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    const resume = r.violations.map((v) => `${v.id} (${v.nodes.length}) : ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
    expect(resume, resume.join('\n')).toEqual([]);
  });
}
