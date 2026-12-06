"use client";

import { useSyncExternalStore } from "react";

const REQUETE = "(prefers-reduced-motion: reduce)";

function abonner(rappel: () => void) {
  const mq = window.matchMedia(REQUETE);
  mq.addEventListener("change", rappel);
  return () => mq.removeEventListener("change", rappel);
}

/**
 * prefers-reduced-motion, suivi en direct. `auServeur` est la valeur du rendu
 * statique : true pour ce qui ne doit pas démarrer seul avant l'hydratation.
 */
export function useMouvementReduit(auServeur = false): boolean {
  return useSyncExternalStore(
    abonner,
    () => window.matchMedia(REQUETE).matches,
    () => auServeur,
  );
}
