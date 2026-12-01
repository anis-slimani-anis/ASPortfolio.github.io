import { useEffect } from 'react';

/**
 * Verrouille le défilement de la page derrière une fenêtre, un panneau ou le menu mobile.
 * Technique compatible iOS Safari (qui ignore overflow: hidden sur body) : le body passe en
 * position fixe à la hauteur courante, puis la position est rendue à la fermeture.
 * Un compteur gère les fenêtres empilées.
 */
let verrous = 0;
let positionY = 0;

function verrouiller() {
  if (verrous++ > 0) return;
  positionY = window.scrollY;
  const b = document.body.style;
  const largeurBarre = window.innerWidth - document.documentElement.clientWidth;
  b.position = 'fixed';
  b.top = `-${positionY}px`;
  b.left = '0';
  b.right = '0';
  b.width = '100%';
  b.overflow = 'hidden';
  if (largeurBarre > 0) b.paddingRight = `${largeurBarre}px`;
  document.documentElement.style.overscrollBehavior = 'none';
}

function deverrouiller() {
  if (--verrous > 0) return;
  verrous = 0;
  const b = document.body.style;
  b.position = '';
  b.top = '';
  b.left = '';
  b.right = '';
  b.width = '';
  b.overflow = '';
  b.paddingRight = '';
  document.documentElement.style.overscrollBehavior = '';
  window.scrollTo(0, positionY);
}

export function useVerrouDefilement(actif = true) {
  useEffect(() => {
    if (!actif) return;
    verrouiller();
    return () => {
      deverrouiller();
    };
  }, [actif]);
}
