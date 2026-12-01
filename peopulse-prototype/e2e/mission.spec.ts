import { expect, test } from '@playwright/test';
import { ouvrirMaquette, propre } from './aides';

const nb = (s: string) => s.replace(/ /g, ' ');

test.describe('Mission utilisateur complète (mode test, scénario vierge)', () => {
  test('P3 déclare son absence, ajoute ses frais de Lyon et envoie la semaine 51', async ({ page }) => {
    await propre(page);

    // Accueil du test : code + consentement, puis la mission.
    await page.goto('#/test');
    const voir = page.getByRole('button', { name: 'Voir ma mission' });
    await expect(voir).toBeDisabled();
    await page.getByLabel('Votre code participant').selectOption('P3');
    await page.getByText('Je participe à un test').click();
    await voir.click();
    await expect(page.getByText('Vous êtes Léa, consultante.')).toBeVisible();
    await page.getByRole('button', { name: 'Commencer le test' }).click();

    // Scénario vierge, sans barre de démo.
    await expect(page.getByRole('heading', { name: 'Semaine 51' })).toBeVisible();
    await expect(page.getByText('Test en cours · participant P3')).toBeVisible();
    await expect(page.getByRole('complementary', { name: 'Barre de démo' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Ven 18 : à compléter/ })).toBeVisible();

    // Un premier passage au récap : ça bloque.
    await page.getByRole('link', { name: 'Vérifier et envoyer' }).click();
    await expect(page.getByRole('heading', { name: 'Ce qui bloque : 1' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Envoyer la semaine 51' })).toBeDisabled();
    await page.getByRole('link', { name: 'Retour à la semaine 51' }).click();

    // Déclarer l'absence : la répartition se calcule en direct.
    await page.getByRole('button', { name: 'Déclarer une absence' }).click();
    const modale = page.getByRole('dialog', { name: 'Déclarer une absence' });
    await expect(modale.getByLabel('Du')).toHaveValue('2026-12-18');
    await modale.getByLabel('Au').selectOption('2027-01-03');
    await expect(modale.getByText('Retour le lundi 4 janvier')).toBeVisible();
    await expect(modale.getByText('9 jours')).toBeVisible(); // départ le matin par défaut
    await modale.getByRole('radio', { name: 'Après-midi' }).click();
    await expect(modale.getByText('8,5 jours')).toBeVisible();
    const lignes = modale.getByRole('listitem');
    await expect(lignes).toHaveCount(4);
    await expect(lignes.nth(3)).toContainText('Semaine 53, côté janvier');
    await expect(lignes.nth(3)).toContainText('facture janvier');
    await modale.getByRole('button', { name: "Poser l'absence" }).click();
    await expect(modale).toHaveCount(0);

    // Le relevé est vraiment mis à jour.
    await expect(page.getByText('Absente du vendredi 18 après-midi au 3 janvier')).toBeVisible();
    await expect(page.getByText('Après-midi absente')).toBeVisible();
    const mois = page.getByRole('complementary', { name: 'Mes semaines et mon mois' });
    expect(nb(await mois.innerText())).toContain('13,5 j');
    expect(nb(await mois.innerText())).toContain('8,5 j');

    // Frais 1 : le train. Sans justificatif, c'est refusé.
    await page.getByRole('button', { name: '+ Ajouter un frais' }).click();
    let panneau = page.getByRole('dialog', { name: 'Ajouter un frais' });
    await panneau.getByLabel('Montant TTC').fill('89');
    await panneau.getByRole('button', { name: 'Ajouter le frais' }).click();
    await expect(panneau.getByText('Le justificatif est obligatoire.')).toBeVisible();
    await panneau.getByRole('button', { name: /Utiliser l'exemple « billet-train.pdf »/ }).click();
    await panneau.getByRole('button', { name: 'Ajouter le frais' }).click();
    await expect(panneau).toHaveCount(0);

    // Frais 2 : l'hôtel, sous le plafond.
    await page.getByRole('button', { name: '+ Ajouter un frais' }).click();
    panneau = page.getByRole('dialog', { name: 'Ajouter un frais' });
    await panneau.getByRole('radio', { name: 'Hôtel' }).click();
    await expect(panneau.getByText('Hôtel : 120 € la nuit au maximum.')).toBeVisible();
    await panneau.getByLabel('Montant TTC').fill('98');
    await expect(panneau.getByText('Frais au-dessus du plafond')).toHaveCount(0);
    await panneau.getByRole('button', { name: /Utiliser l'exemple « facture-hotel.pdf »/ }).click();
    await panneau.getByRole('button', { name: 'Ajouter le frais' }).click();

    expect(nb(await page.getByRole('region', { name: 'Récapitulatif de la semaine' }).innerText())).toContain('187,00 €');
    await expect(page.getByRole('group', { name: /Mer 16 : 1 jour travaillé, 2 frais/ })).toBeVisible();

    // Le récap : rien ne bloque, la relecture automatique pose une question.
    await page.getByRole('link', { name: 'Vérifier et envoyer' }).click();
    await expect(page.getByRole('heading', { name: 'Ce qui bloque : 0' })).toBeVisible();
    await expect(page.getByText('Vendredi 18 : une demi-journée')).toBeVisible();
    await expect(page.getByText('Repéré par la relecture automatique')).toBeVisible();
    await expect(page.getByText('La semaine 53 est coupée en deux')).toBeVisible();
    const facture = page.getByRole('complementary', { name: 'Ce qui part en facture' });
    const txt = nb(await facture.innerText());
    expect(txt).toContain('13,5 j');
    expect(txt).toContain('8,5 j');
    expect(txt).toContain('187,00 €');
    await page.getByRole('button', { name: "Oui, c'est ça" }).click();
    await page.getByRole('button', { name: 'Envoyer la semaine 51' }).click();

    // Envoyée.
    await expect(page.getByText('Semaine 51 envoyée')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Envoyée' })).toBeDisabled();
    await page.getByRole('link', { name: 'Terminer le test' }).click();

    // Questionnaire.
    await page.getByText('6', { exact: true }).click();
    await page.getByLabel("2. Qu'est-ce qui vous a surpris ?").fill('Le récap avant envoi.');
    await page.getByRole('button', { name: 'Envoyer mes réponses' }).click();
    await expect(page.getByText('Merci beaucoup !')).toBeVisible();

    // Résultats et export.
    await page.getByRole('link', { name: 'Voir les résultats' }).click();
    const ligne = page.getByRole('row', { name: /P3/ });
    await expect(ligne).toBeVisible();
    await expect(ligne.getByRole('cell').nth(6)).toHaveText('Oui'); // réussite
    await expect(ligne.getByRole('cell').nth(7)).toHaveText('Non'); // le premier récap bloquait
    const [csv] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exporter en CSV' }).click()]);
    expect(csv.suggestedFilename()).toBe('resultats-tests.csv');
    const [json] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exporter en JSON' }).click()]);
    const data = JSON.parse(await (await json.createReadStream()).toArray().then((c) => Buffer.concat(c).toString()));
    expect(data[0]).toMatchObject({ participant: 'P3', success: true, firstTry: false, blockersSeen: 1, answers: { ease: 6 } });
    expect(data[0].backs).toBeGreaterThanOrEqual(1);
    expect(data[0].inputErrors).toBe(1);
    expect(data[0].totalMs).toBeGreaterThan(0);
  });
});

test('au-dessus du plafond : on peut envoyer, avec un motif', async ({ page }) => {
  await ouvrirMaquette(page);
  await page.getByRole('button', { name: /Nuit d'hôtel · Lyon/ }).click();
  const panneau = page.getByRole('dialog', { name: 'Modifier le frais' });
  await panneau.getByLabel('Montant TTC').fill('142');
  await expect(panneau.getByText('Frais au-dessus du plafond')).toBeVisible();
  await panneau.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(panneau.getByText('Dites pourquoi, en une phrase.')).toBeVisible();
  await panneau.getByLabel('Pourquoi ?').fill('Seul hôtel libre près du client.');
  await panneau.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('Au-dessus du plafond')).toBeVisible();
  await page.getByRole('link', { name: 'Vérifier et envoyer' }).click();
  await expect(page.getByRole('heading', { name: 'Ce qui bloque : 0' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'À vérifier : 2' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Envoyer la semaine 51' })).toBeEnabled();
});

test('le manager refuse une ligne, pas toute la semaine', async ({ page }) => {
  await ouvrirMaquette(page, '/manager');
  await expect(page.getByText('Ceci est un exemple')).toBeVisible();
  await page.getByRole('button', { name: 'Refuser la ligne' }).click();
  await page.getByRole('button', { name: 'Refuser la ligne' }).click(); // sans motif
  await expect(page.getByText('Dites à Léa pourquoi, en une phrase.')).toBeVisible();
  await page.getByLabel('Pourquoi refuser cette ligne ?').fill('Merci de prendre un hôtel sous le plafond.');
  await page.getByRole('button', { name: 'Refuser la ligne' }).click();
  await expect(page.getByText(/Ligne refusée/)).toBeVisible();
  await page.getByRole('button', { name: 'Valider le reste' }).click();
  await expect(page.getByText('Semaine 51 validée')).toBeVisible();
  await expect(page.getByText('À corriger')).toBeVisible();
});

test('retour du 4 janvier : décembre est complet', async ({ page }) => {
  await ouvrirMaquette(page, '/app?date=2027-01-04');
  await expect(page.getByRole('heading', { name: 'Bon retour, Léa !' })).toBeVisible();
  await expect(page.getByText('4 j sur décembre, 0 j sur janvier')).toBeVisible();
  await page.getByRole('button', { name: 'Confirmer les semaines 52 et 53' }).click();
  await expect(page.getByText('Décembre est complet : 13,5 jours facturés.')).toBeVisible();
});

test('clavier : la modale piège le focus et se ferme avec Échap', async ({ page }) => {
  await ouvrirMaquette(page);
  const bouton = page.getByRole('button', { name: 'Déclarer une absence' });
  await bouton.focus();
  await page.keyboard.press('Enter');
  const modale = page.getByRole('dialog');
  await expect(modale).toBeVisible();
  for (let i = 0; i < 15; i++) await page.keyboard.press('Tab');
  expect(await modale.evaluate((m) => m.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(modale).toHaveCount(0);
  await expect(bouton).toBeFocused();
});

test('garde-fous : bandeau et noindex sur chaque page', async ({ page }) => {
  for (const url of ['#/', '#/app', '#/manager', '#/test']) {
    await page.goto(url);
    await expect(page.getByText('Prototype réalisé par Anis Slimani pour un cas pratique Peopulse. Données fictives. Site non officiel.')).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  }
});

test('les paramètres ?date et ?scenario marchent aussi sans recharger la page', async ({ page }) => {
  await ouvrirMaquette(page, '/manager');
  await page.goto('#/app?date=2027-01-04');
  await expect(page.getByRole('heading', { name: 'Bon retour, Léa !' })).toBeVisible();
  await page.goto('#/app?scenario=vierge&date=2026-12-18');
  await expect(page.getByRole('button', { name: /Ven 18 : à compléter/ })).toBeVisible();
});

test.describe('défilement verrouillé derrière les fenêtres', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('pas d\'effet élastique au bout de la page', async ({ page }) => {
    await ouvrirMaquette(page);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overscrollBehaviorY)).toBe('none');
    expect(await page.evaluate(() => getComputedStyle(document.body).overscrollBehaviorY)).toBe('none');
  });

  test('modale, panneau et menu mobile figent la page puis rendent la position', async ({ page }) => {
    await ouvrirMaquette(page);
    const ouvrirEtVerifier = async (ouvrir: () => Promise<void>, fermer: () => Promise<void>) => {
      await page.evaluate(() => window.scrollTo(0, 300));
      await page.waitForTimeout(100);
      await ouvrir();
      expect(await page.evaluate(() => document.body.style.position)).toBe('fixed');
      await page.mouse.wheel(0, 800);
      await page.waitForTimeout(150);
      expect(await page.evaluate(() => document.body.style.top)).toBe('-300px');
      await fermer();
      expect(await page.evaluate(() => document.body.style.position)).toBe('');
      expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(300);
    };

    // Menu mobile (Échap ferme)
    await ouvrirEtVerifier(
      () => page.getByRole('button', { name: 'Ouvrir le menu' }).dispatchEvent('click'),
      async () => { await page.keyboard.press('Escape'); await expect(page.getByRole('button', { name: 'Ouvrir le menu' })).toBeFocused(); },
    );
    // Modale d'absence
    await ouvrirEtVerifier(
      () => page.getByRole('button', { name: 'Déclarer une absence' }).dispatchEvent('click'),
      () => page.keyboard.press('Escape'),
    );
    // Panneau de frais
    await ouvrirEtVerifier(
      () => page.getByRole('button', { name: '+ Ajouter un frais' }).dispatchEvent('click'),
      () => page.getByRole('dialog').getByRole('button', { name: 'Annuler' }).click(),
    );
  });
});
