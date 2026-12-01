import { Page } from '@playwright/test';

/** Repart d'un navigateur propre. */
export async function propre(page: Page) {
  await page.goto('#/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}

export async function ouvrirMaquette(page: Page, chemin = '/app') {
  await propre(page);
  await page.goto(`#${chemin}${chemin.includes('?') ? '&' : '?'}scenario=maquette`);
}
