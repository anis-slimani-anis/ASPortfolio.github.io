# Relevé d'heures de fin d'année · prototype codé

Prototype réalisé par Anis Slimani pour un cas pratique Peopulse (poste de Product Designer Senior).
**Prototype non officiel. Données fictives.** Pas de connexion, pas de mot de passe, pas de paiement,
aucune donnée personnelle réelle.

Le cas : Léa Martin, consultante freelance, remplit son relevé de décembre. Une absence du vendredi 18
après-midi au dimanche 3 janvier, deux fériés (25 décembre, 1er janvier), une demi-journée, un aller-retour
à Lyon (train 89 €, hôtel 98 €, plafond 120 € la nuit).

## URL

Publié avec le portfolio, par GitHub Pages, sur une **URL non listée** (aucun lien depuis le site,
absent du sitemap, `noindex`), comme `/dalma-malus/` :

**https://anisslimani.com/peopulse-releve/**

| Adresse | Écran |
|---|---|
| `/peopulse-releve/` | Page d'accueil du cas |
| `/peopulse-releve/#/app` | Écran 1 · Mon relevé (date simulée : vendredi 18 décembre) |
| `/peopulse-releve/#/app?scenario=vierge` | Écran 1 sans absence ni frais (départ des tests) |
| `/peopulse-releve/#/app/recap` | Écran 4 · Le récap avant envoi |
| `/peopulse-releve/#/manager` | Écran 5 · Vue manager (bonus) |
| `/peopulse-releve/#/app?date=2027-01-04` | Écran 6 · Le retour du 4 janvier |
| `/peopulse-releve/#/test` | Accueil d'un participant au test |
| `/peopulse-releve/#/test/resultats` | Résultats des tests et export |

Le routeur est en mode hash (`#/…`) parce que GitHub Pages ne sait pas renvoyer toutes les routes
vers `index.html`. Un lien collé ou une page rechargée marche donc toujours.

Les écrans 2 (absence) et 3 (frais) s'ouvrent depuis l'écran 1. La barre « Démo », en bas à gauche,
change de rôle, de date, de scénario et réinitialise tout. Elle est masquée en mode test.

## Lancer en local

Node 20 ou plus, depuis ce dossier :

```bash
npm install
npm run dev          # http://localhost:5173/peopulse-releve/
```

```bash
npm test             # Vitest : règles métier (24 tests)
npm run e2e          # Playwright : parcours complet, manager, retour, clavier, garde-fous, accessibilité
npm run captures     # Captures 1440 / 1024 / 768 / 390 dans docs/captures/
```

## Publier une nouvelle version

Le code source est ici, dans `peopulse-prototype/`. La version publiée est le dossier
`peopulse-releve/` à la racine du dépôt, généré par le build.

```bash
npm run build        # régénère ../peopulse-releve/
```

Puis commiter `peopulse-releve/` avec le reste : GitHub Pages le met en ligne au merge sur `main`,
comme le reste du portfolio. Pas de Vercel, pas d'autre service.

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
- **Pas de `robots.txt`** : le site n'en a pas, et un `Disallow` empêcherait les moteurs de lire le `noindex`.
  Même traitement que `/dalma-malus/`.
- **Manager** : l'exemple de l'hôtel à 142 € est signalé par une alerte « Ceci est un exemple ».
- **Justificatif** : le fichier n'est jamais envoyé, seul son nom est gardé. Un bouton « Utiliser
  l'exemple » aide les participants qui n'ont pas de fichier sous la main.

## Garde-fous

- Bandeau permanent : « Prototype réalisé par Anis Slimani pour un cas pratique Peopulse. Données fictives. Site non officiel. »
- `<meta name="robots" content="noindex, nofollow">` sur la page. Aucun lien depuis le portfolio, absent de `sitemap.xml`.
- Le mot « peopulse » est écrit en texte (Poppins Bold, framboise). Aucune image du site peopulse.com.
- Participants identifiés par un code (P1 à P9) seulement.
