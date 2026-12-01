/** Mouvement réduit demandé par le visiteur. */
export function mouvementReduit(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Ferme un <dialog> après sa courte animation de sortie (data-sortie),
 * plus rapide que l'entrée. Sans animation, ferme tout de suite.
 */
export function fermerAvecSortie(d: HTMLDialogElement): void {
  if (!d.open || d.hasAttribute("data-sortie")) return;
  if (mouvementReduit()) {
    d.close();
    return;
  }
  d.setAttribute("data-sortie", "");
  const finir = () => {
    d.removeAttribute("data-sortie");
    if (d.open) d.close();
  };
  // L'animation de sortie dure 180 ms ; le minuteur couvre un navigateur qui ne l'émet pas.
  const minuteur = window.setTimeout(finir, 240);
  d.addEventListener(
    "animationend",
    (e) => {
      if (e.target !== d) return;
      window.clearTimeout(minuteur);
      finir();
    },
    { once: true }
  );
}
