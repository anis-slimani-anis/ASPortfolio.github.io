# Relevé d'heures de fin d'année · prototype codé

Prototype réalisé par Anis Slimani pour un cas pratique Peopulse (poste de Product Designer Senior).
**Prototype non officiel. Données fictives.** Pas de connexion, pas de mot de passe, pas de paiement,
aucune donnée personnelle réelle.

Le cas : Léa Martin, consultante freelance, remplit son relevé de décembre. Une absence du vendredi 18
après-midi au dimanche 3 janvier, deux fériés (25 décembre, 1er janvier), une demi-journée, un aller-retour
à Lyon (train 89 €, hôtel 98 €, plafond 120 € la nuit).

## URL

| Environnement | Branche | URL |
|---|---|---|
| Production | `main` | _à compléter après le premier déploiement Vercel_ |
| Test (staging) | `staging` | _à compléter après le premier déploiement Vercel_ |

Pages utiles :

| Chemin | Écran |
|---|---|
| `/` | Page d'accueil du cas |
| `/app` | Écran 1 · Mon relevé (date simulée : vendredi 18 décembre) |
| `/app?scenario=vierge` | Écran 1 sans absence ni frais (départ des tests) |
| `/app/recap` | Écran 4 · Le récap avant envoi |
| `/manager` | Écran 5 · Vue manager (bonus) |
| `/app?date=2027-01-04` | Écran 6 · Le retour du 4 janvier |
| `/test` | Accueil d'un participant au test |
| `/test/resultats` | Résultats des tests et export |

Les écrans 2 (absence) et 3 (frais) s'ouvrent depuis l'écran 1. La barre « Démo », en bas à gauche,
change de rôle, de date, de scénario et réinitialise tout. Elle est masquée en mode test.

## Lancer en local

Node 20 ou plus.

```bash
npm install
npm run dev          # http://localhost:5173
```

```bash
npm test             # Vitest : règles métier (24 tests)
npm run e2e          # Playwright : parcours complet, manager, retour, clavier, garde-fous, accessibilité (15 tests)
npm run captures     # Captures 1440 / 1024 / 768 / 390 dans docs/captures/
npm run build        # Build de production dans dist/
```

Playwright construit l'application et lance `vite preview` tout seul (port 4173).

## Déployer sur Vercel

Le dossier contient un `vercel.json` (build Vite, réécriture des routes vers `index.html`,
en-tête `X-Robots-Tag: noindex, nofollow`).

1. Mettre ce dossier dans un dépôt GitHub. Le plus simple : un dépôt dédié `peopulse-prototype`
   avec deux branches, `main` et `staging`. (Si le dossier reste dans un autre dépôt, indiquer
   `peopulse-prototype` comme **Root Directory** à l'étape 2.)
2. Sur vercel.com : **Add New… → Project**, importer le dépôt. Framework : Vite. Build : `npm run build`.
   Sortie : `dist`.
3. **Settings → Git → Production Branch** : `main`. Chaque push sur `main` met à jour la production.
4. Chaque push sur `staging` crée un déploiement de test (preview). Pour une adresse stable :
   **Settings → Domains → Add**, par exemple `peopulse-proto-staging.vercel.app`, rattaché à la branche `staging`.
5. Reporter les deux URL dans le tableau en haut de ce fichier.

En ligne de commande, avec la CLI Vercel :

```bash
npx vercel link
```

```bash
npx vercel deploy          # déploiement de test
```

```bash
npx vercel deploy --prod   # production
```

## Mode test utilisateur

1. Le participant ouvre `/test`, choisit son code (P1 à P9), accepte la phrase de consentement, lit la mission.
2. « Commencer le test » ouvre le prototype en scénario vierge, sans barre de démo. La mission reste
   lisible via « Revoir la mission ».
3. Après l'envoi de la semaine 51, « Terminer le test » mène à `/test/merci` : facilité de 1 à 7,
   « Qu'est-ce qui vous a surpris ? », « Qu'est-ce qui manquait ? ».

Mesures enregistrées, sans nom ni e-mail :

| Mesure | Comment |
|---|---|
| Temps total | du clic sur « Commencer » à l'envoi |
| Temps par étape | Mon relevé, Déclarer une absence, Ajouter un frais, Récap |
| Réussite de la tâche | absence du 18 après-midi au 3 janvier + train 89 € et hôtel 98 € justifiés, envoi fait |
| Envoyé du premier coup | rien ne bloquait à la première ouverture du récap |
| Blocages vus | points bloquants différents affichés dans le récap |
| Retours arrière | « Retour à la semaine 51 » et bouton retour du navigateur |
| Clics par écran | clics sur les éléments interactifs |
| Erreurs de saisie | montant illisible, motif ou justificatif manquant à la validation |

### Exporter les résultats

Ouvrir `/test/resultats` **dans le navigateur qui a servi au test**, puis « Exporter en CSV » ou
« Exporter en JSON ». Les sessions restent dans le `localStorage` de ce navigateur
(`peopulse-test-sessions`) : rien ne part sur un serveur.

Pour brancher un vrai stockage plus tard : écrire une classe qui respecte l'interface `ResultStore`
(`src/test/resultStore.ts`) et l'enregistrer avec `setResultStore(...)` au démarrage.

## Règles métier

Tout est calculé dans `src/domain/`, rien n'est écrit en dur dans les écrans :

- `dates.ts`, `calendar.ts` : semaines ISO (S50 à S53), fériés posés d'avance.
- `rules.ts` : statut de chaque jour, totaux de la semaine et du mois, répartition de l'absence par
  semaine et par facture (S53 coupée 4 j décembre / 0 j janvier), plafond hôtel, relecture avant envoi.
- `data.ts` : les scénarios « maquette » et « vierge ».

Ce qui bloque l'envoi : un jour ouvré sans statut, un frais sans justificatif.
Ce qui prévient : un frais au-dessus du plafond (un motif est demandé).
La relecture automatique (l'idée IA, simulée par des règles) signale une demi-journée, un frais posé un
jour d'absence, un hôtel sans déplacement. Elle pose une question, elle ne corrige jamais seule.

## Structure

```
src/
  domain/        règles métier + tests Vitest
  components/    Bouton, Pastille, CaseJour, Champ, Alerte, LigneFrais, BarreRecap, BarrePortail,
                 Semaine, TotauxDuMois, Segment, CaseACocher, Justificatif, LigneRepartition,
                 Fenetre (Modale, Panneau, EnTeteFenetre), LigneManager, Bandeau, BarreDemo
  pages/         Accueil, app/ (relevé, absence, frais, récap, retour), Manager, test/
  store/         état Zustand (relevé, frais, absence, rôle, date simulée), persisté en localStorage
  test/          mesures du mode test, ResultStore, export CSV
  styles/        tokens CSS (:root), repris dans tailwind.config.js
e2e/             Playwright : mission complète, accessibilité (axe), captures
docs/maquette/   les 6 écrans Figma de référence
docs/captures/   les captures du prototype, 1440 / 1024 / 768 / 390
```

## Écarts assumés avec la spec

- **Hauteur de la barre de navigation** : 100 px en desktop, comme dans la maquette Figma
  (la spec écrite dit 72 px). 72 px sous 1024 px.
- **Contraste AA** : l'orange `#D0602A` fait environ 4:1 sur blanc. Le texte orange (« Absence »,
  « Après-midi absente ») et les libellés de pastilles utilisent une variante plus foncée du même
  ton (`--statut-*-texte`). Points, fonds et icônes gardent les couleurs du design system.
- **Colonne gauche** : 400 px à partir de 1440 px, 320 px entre 1024 et 1440 px pour laisser
  respirer les cases jour.
- **Manager** : l'exemple de l'hôtel à 142 € est signalé par une alerte « Ceci est un exemple ».
- **Justificatif** : le fichier n'est jamais envoyé, seul son nom est gardé. Un bouton « Utiliser
  l'exemple » aide les participants qui n'ont pas de fichier sous la main.

## Garde-fous

- Bandeau permanent : « Prototype réalisé par Anis Slimani pour un cas pratique Peopulse. Données fictives. Site non officiel. »
- `<meta name="robots" content="noindex, nofollow">`, `robots.txt` qui interdit tout, en-tête `X-Robots-Tag` sur Vercel.
- Le mot « peopulse » est écrit en texte (Poppins Bold, framboise). Aucune image du site peopulse.com.
- Participants identifiés par un code (P1 à P9) seulement.
