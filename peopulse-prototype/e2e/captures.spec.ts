import { expect, Page, test } from '@playwright/test';
import { ouvrirMaquette, propre } from './aides';

/**
 * Captures de chaque écran en 1440, 1024, 768 et 390 px de large.
 * Lancer : npm run captures (écrit dans docs/captures/).
 */
test.skip(!process.env.CAPTURES, 'Captures seulement avec CAPTURES=1');

const LARGEURS = [
  { w: 1440, h: 1024 },
  { w: 1024, h: 768 },
  { w: 768, h: 1024 },
  { w: 390, h: 844 },
];

const dossier = 'docs/captures';
async function shot(page: Page, nom: string, w: number, plein = true) {
  await page.waitForTimeout(300); // fin des transitions de couleur
  await page.screenshot({ path: `${dossier}/${nom}-${w}.png`, fullPage: plein });
}

/** Écrans du prototype : la barre récap est fixe sous 1024 px, on capture le haut puis le bas de l'écran. */
async function shotApp(page: Page, nom: string, w: number) {
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${dossier}/${nom}-${w}.png` });
  if (w >= 1024) return;
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${dossier}/${nom}-${w}-bas.png` });
}

for (const { w, h } of LARGEURS) {
  test.describe(`${w} px`, () => {
    test.use({ viewport: { width: w, height: h } });

    test(`accueil ${w}`, async ({ page }) => {
      await propre(page);
      await page.goto('#/');
      await page.waitForTimeout(400);
      await shot(page, '00-accueil', w);
    });

    test(`écran 1 · mon relevé ${w}`, async ({ page }) => {
      await ouvrirMaquette(page);
      await expect(page.getByRole('heading', { name: 'Semaine 51' })).toBeVisible();
      await shotApp(page, '01-mon-releve', w);
    });

    test(`écran 2 · déclarer une absence ${w}`, async ({ page }) => {
      await ouvrirMaquette(page);
      await page.getByRole('button', { name: 'Déclarer une absence' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await shot(page, '02-absence', w, false);
    });

    test(`écran 3 · ajouter un frais ${w}`, async ({ page }) => {
      await ouvrirMaquette(page);
      await page.getByRole('button', { name: '+ Ajouter un frais' }).click();
      const panneau = page.getByRole('dialog');
      await panneau.getByRole('radio', { name: 'Hôtel' }).click();
      await panneau.getByLabel('Montant TTC').fill('142,00 €');
      await panneau.getByLabel('Pourquoi ?').fill('Seul hôtel libre près du client.');
      await shot(page, '03-frais', w, false);
    });

    test(`écran 4 · récap avant envoi ${w}`, async ({ page }) => {
      await ouvrirMaquette(page);
      await page.getByRole('link', { name: 'Vérifier et envoyer' }).click();
      await expect(page.getByRole('heading', { name: "Avant d'envoyer la semaine 51" })).toBeVisible();
      await shotApp(page, '04-recap', w);
    });

    test(`état · semaine envoyée ${w}`, async ({ page }) => {
      await ouvrirMaquette(page, '/app/recap');
      await page.getByRole('button', { name: 'Envoyer la semaine 51' }).click();
      await expect(page.getByText('Semaine 51 envoyée')).toBeVisible();
      await shotApp(page, '04b-envoyee', w);
    });

    test(`écran 5 · manager ${w}`, async ({ page }) => {
      await ouvrirMaquette(page, '/manager');
      await expect(page.getByRole('heading', { name: 'Léa Martin · semaine 51' })).toBeVisible();
      await shotApp(page, '05-manager', w);
    });

    test(`écran 6 · retour du 4 janvier ${w}`, async ({ page }) => {
      await ouvrirMaquette(page, '/app?date=2027-01-04');
      await expect(page.getByRole('heading', { name: 'Bon retour, Léa !' })).toBeVisible();
      await shotApp(page, '06-retour', w);
    });

    test(`mode test ${w}`, async ({ page }) => {
      await propre(page);
      await page.goto('#/test');
      await shot(page, '07-test-accueil', w);
      await page.goto('#/test/resultats');
      await shot(page, '08-test-resultats', w);
    });
  });
}
