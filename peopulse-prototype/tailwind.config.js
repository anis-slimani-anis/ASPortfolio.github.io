/** @type {import('tailwindcss').Config} */
const v = (name) => `var(--${name})`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    screens: { sm: '390px', md: '768px', lg: '1024px', xl: '1440px' },
    extend: {
      colors: {
        texte: {
          principal: v('texte-principal'),
          courant: v('texte-courant'),
          secondaire: v('texte-secondaire'),
          inverse: v('texte-inverse'),
          lien: v('texte-lien'),
        },
        action: {
          primaire: v('action-primaire'),
          'primaire-survol': v('action-primaire-survol'),
          secondaire: v('action-secondaire'),
          'secondaire-survol': v('action-secondaire-survol'),
          desactive: v('action-desactive'),
        },
        fond: { page: v('fond-page'), surface: v('fond-surface'), teinte: v('fond-teinte') },
        gris: { 50: v('gris-50') },
        bordure: { defaut: v('bordure-defaut'), forte: v('bordure-forte') },
        statut: {
          travaille: v('statut-travaille'),
          'travaille-fond': v('statut-travaille-fond'),
          'travaille-texte': v('statut-travaille-texte'),
          frais: v('statut-frais'),
          'frais-fond': v('statut-frais-fond'),
          'frais-texte': v('statut-frais-texte'),
          absence: v('statut-absence'),
          'absence-fond': v('statut-absence-fond'),
          'absence-texte': v('statut-absence-texte'),
          ferie: v('statut-ferie'),
          'ferie-fond': v('statut-ferie-fond'),
          'ferie-texte': v('statut-ferie-texte'),
          'neutre-texte': v('statut-neutre-texte'),
          'neutre-fond': v('statut-neutre-fond'),
        },
        retour: {
          succes: v('retour-succes'),
          'succes-fond': v('retour-succes-fond'),
          info: v('retour-info'),
          'info-fond': v('retour-info-fond'),
          alerte: v('retour-alerte'),
          'alerte-fond': v('retour-alerte-fond'),
          bloquant: v('retour-bloquant'),
          'bloquant-fond': v('retour-bloquant-fond'),
        },
        marine: { 900: v('marine-900') },
      },
      fontFamily: {
        titre: ['Poppins', 'system-ui', 'sans-serif'],
        corps: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        h1: ['36px', { lineHeight: '44px', fontWeight: '700' }],
        h2: ['28px', { lineHeight: '36px', fontWeight: '600' }],
        h3: ['20px', { lineHeight: '28px', fontWeight: '600' }],
        corps: ['17px', { lineHeight: '26px' }],
        petit: ['15px', { lineHeight: '22px' }],
        libelle: ['14px', { lineHeight: '20px', fontWeight: '500' }],
        chiffre: ['24px', { lineHeight: '32px', fontWeight: '600' }],
        bouton: ['16px', { lineHeight: '24px', fontWeight: '600' }],
      },
      borderRadius: { carte: '8px', option: '6px', champ: '6px', pastille: '4px', modale: '12px' },
      spacing: { marge: '48px', colonne: '400px', gouttiere: '40px', section: '32px', groupe: '12px', nav: '72px' },
      boxShadow: {
        // Seules exceptions autorisées : modale et panneau latéral.
        modale: '0 24px 64px rgba(18, 13, 91, 0.24)',
        none: 'none',
      },
    },
  },
  plugins: [],
};
