# Recap · Peopulse coded prototype (« Le relevé d'heures de fin d'année »)

Paste this whole file into a Claude conversation to review the content. All on-screen text is in French
and quoted exactly. Items marked **[written by Claude]** are not in the original brief or the Figma note:
review them first.

---

## 1. Context

- **Who:** Anis Slimani, Product Designer, applying for a Senior Product Designer role at Peopulse
  (HR platform for temp workers and freelancers). Due Wednesday, December 2, 2026, 6:00 pm.
- **The case:** Léa Martin, a freelance consultant, fills in her year-end timesheet on a computer.
  The tricky parts:
  - an absence from Friday Dec 18 (afternoon) to Sunday Jan 3, spanning two months;
  - two public holidays inside it (Dec 25, Jan 1);
  - a half day on Friday Dec 18 (worked in the morning, away in the afternoon);
  - a trip to Lyon in week 51: train €89 and one hotel night at €98 (hotel cap €120 a night), with receipts.
- **Already done by Anis in Figma:** discovery, design system, wireframes, 6 final screens, clickable
  prototype, one-page note (file `ITOgdDm7JuJFJiY4vFMHOU`).
- **What this session added:** a coded, responsive prototype with real calculations, a user test mode,
  and a landing page for the case. It is published on Anis's portfolio.

## 2. Where it lives

- **Public URL (after merging the PR):** https://anisslimani.com/peopulse-releve/
  - Unlisted, like `/dalma-malus/`: no card or link on the portfolio, not in `sitemap.xml`,
    `<meta name="robots" content="noindex, nofollow">`.
  - Published by GitHub Pages with the rest of the portfolio (no Vercel, no other service).
- **Pull request:** anis-slimani-anis/ASPortfolio.github.io#2, branch `claude/epic-galileo-0a7vhm`.
  Not merged: Anis does the merge (rule in the repo's CLAUDE.md).
- **Folders in the repo:**
  - `peopulse-releve/`: the published build (static).
  - `peopulse-prototype/`: source code, tests, Figma reference screens (`docs/maquette/`),
    50 screenshots at 1440 / 1024 / 768 / 390 (`docs/captures/`), README.
  - No existing portfolio file was changed.
- **Run locally:** from the repo root, `python3 -m http.server 8080`, then open
  http://localhost:8080/peopulse-releve/
- **Screen addresses:** the router uses `#` because GitHub Pages cannot redirect app routes.
  | Address | Screen |
  |---|---|
  | `/peopulse-releve/` | Landing page for the case |
  | `#/app` | Screen 1 · Mon relevé (simulated date: Friday Dec 18) |
  | `#/app?scenario=vierge` | Screen 1 with no absence and no expenses (start of the user tests) |
  | `#/app/recap` | Screen 4 · Récap avant envoi |
  | `#/manager` | Screen 5 · Manager view |
  | `#/app?date=2027-01-04` | Screen 6 · Return on January 4 |
  | `#/test`, `#/test/merci`, `#/test/resultats` | User test mode |

## 3. Stack

Vite, React, TypeScript, Tailwind CSS (tokens as CSS variables in `:root`, mapped in `tailwind.config`),
React Router (hash mode), Zustand (state saved in the browser), local fonts (Poppins 600/700,
Inter 400/500/600). Vitest for the business rules, Playwright for end-to-end tests, accessibility (axe)
and screenshots.

## 4. Design system (from the Figma file)

- Square style, no borders, no shadows. White blocks on a light grey page.
- Borders only on inputs, checkboxes and the receipt drop zone (dashed). Shadows only on the modal and the side panel.
- Colors, type scale (Poppins for titles and numbers, Inter for text) and radii (8 / 6 / 4 / 12) follow the
  Figma tokens.
- 19 reusable components: Bouton, Pastille, CaseJour, Champ, Alerte, LigneFrais, BarreRecap, BarrePortail,
  Semaine, TotauxDuMois, Segment, CaseACocher, Justificatif, LigneRepartition, EnTeteFenetre, LigneManager,
  plus Modale, Panneau, the « non officiel » banner and the Démo bar.
- Every screen was compared with the Figma screens at 1440 × 1024, then spacing, sizes and colors were fixed.

## 5. Business rules (all calculated, nothing hard-coded)

- Unit: days and half days, daily rate, no hours.
- Holidays: Dec 25, 2026 and Jan 1, 2027. Set in advance, locked, never billed, never counted as absence.
- ISO weeks: S50 (Dec 7 to 13), S51 (14 to 20), S52 (21 to 27), S53 (Dec 28 to Jan 3).
  S53 is split between the December invoice (28 to 31) and the January invoice (1 to 3).
- Absence split: S51 ½ d, S52 4 d, S53 December 4 d, S53 January 0 d. Total 8.5 days not billed.
- December: 22 working days. Billed 13.5 d, absence 8.5 d, holidays 1 d, re-billed expenses €187.
- S51: 4.5 days billed (Mon 14 to Thu 17 + Friday 18 morning), ½ day of absence.
- Lyon: Wednesday 16 and Thursday 17. Train round trip Paris – Lyon €89 (`billet-train.pdf`) and hotel night €98
  (`facture-hotel.pdf`), both on Wednesday 16.
- Hotel cap: €120 a night, from the mission contract. Above it: a warning, not a block, and a reason is required.
- **Blocks sending:** a working day with no status, an expense with no receipt.
- **Warns:** an expense above the cap.
- Vocabulary: « Absence », never « congé payé » (a freelancer has no paid leave).
- The manager rejects one line, not the whole week.
- Automatic review (the AI idea, simulated with rules): flags a half day, an expense on an absence day,
  a hotel with no trip. It asks a question, it never corrects on its own.

## 6. Screens and key copy

### Landing page `/peopulse-releve/`
- Tag « Cas pratique · Product Designer Senior », title « Le relevé d'heures de fin d'année »,
  sentence « Une absence sur deux mois, deux fériés, une demi-journée et un aller-retour à Lyon. Envoyé du premier coup. »
- Buttons « Essayer le prototype », « Participer à un test ».
- Three figure cards: « Facturés en décembre 13,5 j », « Absence en décembre 8,5 j », « Frais en décembre 187 € ». **[written by Claude]**
- On the right, a live preview of « Mon relevé » built with the real components (not an image).
  Caption « Aperçu vivant de « Mon relevé » : les chiffres sont calculés, pas dessinés. » **[written by Claude]**
- **« Pourquoi décembre est piégeux »**: intro « Léa Martin est consultante freelance. En décembre, elle doit envoyer un relevé juste alors que tout se complique. Une seule erreur et le relevé revient. La facture part en retard. » Four cards **[card texts written by Claude]**:
  - « Une absence sur deux mois » · « Du vendredi 18 après-midi au dimanche 3 janvier. Une seule absence, mais deux factures : décembre et janvier. »
  - « Deux jours fériés » · « Le 25 décembre et le 1er janvier tombent pendant l'absence. Ils ne se facturent pas et ne comptent pas comme absence. »
  - « Une demi-journée » · « Vendredi 18, Léa travaille le matin et part l'après-midi. Une moitié est facturée, l'autre non. »
  - « Des frais avec un plafond » · « Un aller-retour à Lyon (89 €) et une nuit d'hôtel (98 €, plafond 120 €). Chaque frais a son justificatif. »
- **« Ce que je propose »**: the 4 decisions + manager bonus, same text as the Figma note
  (« On compte en jours et demi-journées. », « L'absence se déclare une seule fois. », « Chaque frais est rattaché à un jour. », « Un récap avant l'envoi. », « Bonus, côté manager. »), with links to the prototype, the manager view and the January 4 return.
- **« Comment je saurai que ça marche »**: North Star « Les relevés validés du premier coup » (« La part des relevés acceptés sans aller-retour avec le manager. »), guardrail « Le temps pour remplir une semaine » (« Il ne doit pas augmenter. Sinon, on a déplacé l'effort. »). Note: « Le mode test de ce prototype mesure déjà les deux : envoi réussi du premier coup et temps par étape. » **[written by Claude]**
- **« Ma méthode »** **[step texts written by Claude]**:
  - Map (Fait): « Comprendre le mois de décembre de Léa et de son manager, de la mission à la facture. »
  - Assess (Fait): « Lister les cas piégeux et ce qui fait revenir un relevé. »
  - Solve (Fait): « Trancher : jours et demi-journées, absence déclarée une fois, frais rattachés à un jour, récap avant envoi. »
  - Tailor (Fait): « Design system, wireframes, 6 écrans finaux, prototype cliquable et note d'une page. »
  - Execute (Maintenant): « Ce prototype codé, responsive, déployé sur un environnement de test. »
  - Release (Ensuite): « Des tests avec 5 consultants, puis un pilote chez un client pour mesurer la North Star. »
- Footer: « Anis Slimani », « Product Designer · anisslimani.com », « Prototype non officiel. Données fictives. Aucun lien avec le site peopulse.com. »

### Screen 1 · Mon relevé (consultant, Friday Dec 18)
- Top nav: « peopulse » (text, Poppins Bold, raspberry), Missions / **Relevés** / Frais / Factures, chip « Mission · Atelier Nova », avatar « LM ». Links outside the case open a page « … n'est pas dans ce prototype » with a way back. **[written by Claude]**
- Left column: « Mes semaines » (S50 « Validé », S51 « Brouillon », S52 and S53 « Absence »), « Mon mois » (« Décembre 2026 »: Jours facturés, Absence (non facturée), Fériés, Frais refacturés).
- Main: « Semaine 51 », « Du 14 au 20 décembre. À envoyer vendredi 18. », button « Déclarer une absence ».
- Info alert « Absente du vendredi 18 après-midi au 3 janvier » / « Les semaines 52 et 53 sont déjà remplies. Vous les confirmerez au retour. »
- 5 day boxes: « 1 j », « 1 j », « 1 j · 2 frais », « 1 j », « ½ j » + « Après-midi absente ». Then « Samedi 19 et dimanche 20 : week-end, rien à remplir. »
- « Frais · déplacement à Lyon », « + Ajouter un frais », the two expense lines (clicking one edits it).
- Bottom bar: Jours facturés 4,5 j · Absence ½ j · Frais 187,00 € · « Vérifier et envoyer ».
- Blank version (`?scenario=vierge`): Friday shows « À compléter » (click: « J'ai travaillé ce jour » / « J'étais absente »), no expenses (« Pas encore de frais cette semaine. Un trajet, un hôtel, un repas ? Ajoutez-le au jour où il a eu lieu. » **[written by Claude]**), bar shows « 1 point bloquant ».
- Other weeks can be opened from the left column (S50 read-only, S52/S53 « Déjà remplie, à confirmer au retour. »). **[written by Claude]**

### Screen 2 · Déclarer une absence (modal)
- « Déclarer une absence », « Choisissez les dates, on répartit les jours. »
- « Du » + Matin / Après-midi segment, « Au » with help « Retour le lundi 4 janvier ».
- « Comment ça se répartit »: 4 lines calculated live (« Semaine 51 · Vendredi 18 après-midi · facture décembre · ½ j », « Semaine 52 · du lun 21 au jeu 24 · férié le 25 · 4 j », « Semaine 53 · Du lundi 28 au jeudi 31 · 4 j », « Semaine 53, côté janvier · Vendredi 1er férié, puis week-end · facture janvier · 0 j »).
- « Total non facturé · 8,5 jours », « Le 25 décembre et le 1er janvier sont fériés : ils ne comptent pas. »
- Buttons « Annuler », « Poser l'absence » (plus « Retirer l'absence » when one exists **[written by Claude]**).
- In the blank scenario the absence starts on the morning by default, so the participant has to choose « Après-midi » (that's part of what the test checks).

### Screen 3 · Ajouter un frais (side panel)
- « Ajouter un frais », « Mercredi 16 décembre, à Lyon. »
- « Type de frais » (Transport / Hôtel / Repas), « Jour », « Montant TTC » (help « Hôtel : 120 € la nuit au maximum. »; for other types « Le montant payé, taxes comprises. » **[written by Claude]**).
- Above the cap: alert « Frais au-dessus du plafond » / « Vous pouvez l'envoyer. Dites simplement pourquoi. », then a required « Pourquoi ? » field.
- « Justificatif (obligatoire) »: « Déposez le justificatif ici », « ou parcourir vos fichiers · PDF, JPG ». Extra button « Pas de fichier sous la main ? Utiliser l'exemple « billet-train.pdf » » for test participants **[written by Claude]**.
- « Refacturé au client » checked by default. Buttons « Annuler », « Ajouter le frais ».
- Error messages **[written by Claude]**: « Indiquez un montant, par exemple 89,00. », « Dites pourquoi, en une phrase. », « Le justificatif est obligatoire. »

### Screen 4 · Récap avant envoi
- « ← Retour à la semaine 51 », « Avant d'envoyer la semaine 51 », « On a tout relu. Il reste 1 point à regarder. »
- « Ce qui bloque : 0 » → « Rien ne bloque » / « Tous les jours sont remplis et les deux justificatifs sont là. »
- « À vérifier : 1 » → « Vendredi 18 : une demi-journée » / « Matin travaillé, après-midi absente. C'est bien ça ? », buttons « Oui, c'est ça » / « Modifier », chip « ✦ Repéré par la relecture automatique ».
- « Prêt pour plus tard : 2 » (S52, S53).
- Right: « Ce qui part en facture » (December totals) + « La semaine 53 est coupée en deux » / « Du 28 au 31 : décembre. Du 1er au 3 : janvier. »
- « Envoyer la semaine 51 » is disabled while anything blocks. Blocking items get a « Corriger » button **[written by Claude]**.
- Other automatic review messages **[written by Claude]**: « … : posé un jour d'absence » / « Vous étiez absente le … C'est bien ça ? », « … : sans déplacement » / « Une nuit d'hôtel, mais aucun trajet cette semaine. C'est bien ça ? »

### « Semaine 51 envoyée » state
- Success alert « Semaine 51 envoyée » / « Atelier Nova la reçoit. On vous prévient dès qu'elle est validée. » **[second sentence written by Claude]**, S51 chip « Envoyé », disabled button « Envoyée ».

### Screen 5 · Manager view (bonus)
- Nav Équipe / **À valider** / Factures, chip « Équipe · 6 consultants », avatar « CR » (screen reader name « Claire Robin, manager » **[name invented by Claude]**).
- « Cette semaine »: Léa Martin « 4,5 j · 2 frais » (À valider), Karim Benali « 5 j » (Validé), Sophie Durand « 3 j · 1 frais » (Validé).
- « Léa Martin · semaine 51 », « Mission Atelier Nova. Envoyé vendredi 18 à 17h40. »
- Example alert « Ceci est un exemple » / « Pour montrer la vue manager, la nuit d'hôtel coûte ici 142,00 €, au-dessus du plafond de 120 €. » **[written by Claude, the brief asked to flag the example]**
- « À regarder : 1 »: « Nuit d'hôtel · Lyon · 142,00 € », « Plafond 120 €. Motif : « Seul hôtel libre près du client. » », « Refuser la ligne » / « OK ».
- Rejecting asks « Pourquoi refuser cette ligne ? » (help « Léa verra ce motif et pourra corriger la ligne. »), then the line turns red and the button becomes « Valider le reste » **[written by Claude]**.
- « Le reste est conforme »: 5 days + train. Bar 4,5 j · ½ j · 231,00 € · « Valider la semaine ».
- After validating: « Semaine 51 validée » / « Léa est prévenue. Ses jours partent sur la facture de décembre. » or, with a rejected line, « Tout est validé sauf la nuit d'hôtel. Léa reçoit votre motif et peut corriger cette ligne. » **[written by Claude]**

### Screen 6 · Return on January 4
- « Bon retour, Léa ! », « Vos semaines 52 et 53 sont déjà remplies. Vérifiez, puis confirmez. »
- « Semaine 52 · du 21 au 27 décembre » + tag « Facture de décembre »; « Semaine 53 · du 28 décembre au 3 janvier » + tag « 4 j sur décembre, 0 j sur janvier ». 7 boxes each (Absence, Férié, Week-end).
- « Les jours fériés sont posés et bloqués. Ils ne sont pas facturés. »
- Bar 0 j · 8 j · 0,00 € · « Confirmer les semaines 52 et 53 » → « Décembre est complet : 13,5 jours facturés. »
- If week 51 was not sent: info « La semaine 51 n'est pas encore partie » with a link. **[written by Claude]**

### Démo bar (bottom left, collapsible, hidden in test mode)
Rôle (Consultant / Manager), Date simulée (18 déc. / 4 janv.), Scénario (Maquette / Vierge), « Tout réinitialiser ».

## 7. User test mode

- `#/test`: « Merci de participer », « Ce test dure une dizaine de minutes. On teste le prototype, pas vous : il n'y a pas de mauvaise réponse. » **[written by Claude]**, participant code P1 to P9 (« Pas de nom, pas d'e-mail. »), consent « Je participe à un test d'un prototype fictif. Mes clics et mes temps sont enregistrés de façon anonyme. »
- Mission: « Vous êtes Léa, consultante. Nous sommes le vendredi 18 décembre. Vous partez ce soir jusqu'au 3 janvier, vous avez travaillé ce matin. Déclarez votre absence, ajoutez vos frais de Lyon (train 89 €, hôtel 98 €), puis envoyez votre semaine 51. » Can be reread at any time from a strip at the top (« Revoir la mission »).
- The prototype then starts blank, with no Démo bar.
- Measured: total time, time per step (Mon relevé, Absence, Frais, Récap), task success, sent first time (nothing blocked on the first visit to the récap), blocking points seen, back steps, clicks per screen, input errors.
- `#/test/merci`: « C'est terminé », ease 1 to 7, « Qu'est-ce qui vous a surpris ? », « Qu'est-ce qui manquait ? ».
- `#/test/resultats`: table of the sessions in this browser, North Star count, export JSON and CSV. No server: results stay in the browser that ran the test. A `ResultStore` interface is ready to plug in real storage later.

## 8. Responsive, accessibility, polish

- Desktop 1440 matches Figma. At 1024 the left column is 320 px. Below 1024 the left column moves under the
  content and the summary bar stays fixed at the bottom. Below 768 the day boxes become a compact list, the
  modal and panel go full screen, the nav becomes a menu.
- Full keyboard navigation, visible raspberry focus ring (2 px), focus trap and Escape on the modal and panel,
  ARIA roles, `lang="fr"`, no text under 14 px. axe finds no WCAG AA issue on 9 pages.
- No rubber-band bounce when scrolling past the top or bottom of a page. The page behind the modal, panel and
  mobile menu is locked (works on iPhone too) and comes back to the same spot.

## 9. Guardrails

- Permanent top banner: « Prototype réalisé par Anis Slimani pour un cas pratique Peopulse. Données fictives. Site non officiel. »
- `noindex, nofollow` on the page, no link from the portfolio, not in the sitemap. No `robots.txt` (the site has none, and a `Disallow` would stop search engines from reading the `noindex`).
- No login, no password, no payment, no real personal data. Participants are codes only.
- No images or logos from peopulse.com. « peopulse » is written as text.
- No em dash anywhere in the interface.

## 10. Deliberate differences from the written brief

| Brief | Prototype | Why |
|---|---|---|
| Nav bar 72 px | 100 px on desktop, 72 px on mobile | Matches the Figma screens |
| Orange `#D0602A` for text | A slightly darker orange for text and status labels | `#D0602A` is about 4:1 on white, under AA. Dots and fills keep the token |
| Left column 400 px | 400 px from 1440, 320 px between 1024 and 1440 | Day boxes were too squeezed at 1024 |
| Vercel, `main` + `staging` | GitHub Pages on the portfolio, unlisted URL | Anis's request |
| Routes `/app`, `/manager`… | `#/app`, `#/manager`… | GitHub Pages cannot redirect app routes |
| `robots.txt` that blocks everything | `noindex` only | Same treatment as `/dalma-malus/` |
| Receipt upload | Only the file name is kept, plus an example-file button | No server, and participants may have no file |

## 11. Tests run

- Vitest: 24 tests (absence split, December totals, S53 split, blocks, cap, formats, test task, CSV export).
- Playwright: 18 tests (full test mission from P3 to the export, cap with a reason, manager rejecting a line,
  January 4 return, keyboard, banner and noindex, `?date` / `?scenario` without reload, no bounce, scroll lock,
  axe on 9 pages).
- The repo served as static files like GitHub Pages: every screen loads with no errors, and so does the portfolio homepage.

## 12. Questions for the content review

1. Read every line marked **[written by Claude]**: tone, plain spoken French, no em dash.
2. The landing page method texts (Map, Assess, Solve, Tailor, Execute, Release): do they match the way Anis describes the method?
3. « Claire Robin » as the manager's name (screen reader only): keep it or change it?
4. The success sentence after sending: « On vous prévient dès qu'elle est validée. »: is this a real promise of the product?
5. The « Utiliser l'exemple » receipt button: fine for tests, but should it be hidden outside test mode?
6. The figure cards in the landing hero (13,5 j / 8,5 j / 187 €): helpful or redundant with the live preview?
7. The footer line « Aucun lien avec le site peopulse.com. »: right wording, or too cold for a hiring team?
8. The note in the Figma one-pager says « J'ai codé le prototype (lien dans le mail) »: the link to give is https://anisslimani.com/peopulse-releve/ (once the PR is merged).
