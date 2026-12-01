"use client";

import { useSilhouette } from "./Silhouettes";

/** Cote en millimètres, au format du dessin technique de l'accueil (« 95.0 »). */
const mm = (v: number) => (Number.isInteger(v) ? `${v}.0` : v.toFixed(1));

/**
 * Bords du dessin dans sa boîte carrée, en pourcentages. Sans silhouette
 * (rendu WebP publié), la cote s'appuie sur la boîte entière.
 */
function useCadre(slug: string) {
  const s = useSilhouette(slug);
  if (!s) return { gauche: 0, haut: 0, droite: 100, bas: 100 };
  const [vx, vy, vw, vh] = s.viewBox.split(/[\s,]+/).map(Number);
  const [x0, y0, x1, y1] = s.boite;
  return {
    gauche: ((x0 - vx) / vw) * 100,
    haut: ((y0 - vy) / vh) * 100,
    droite: ((x1 - vx) / vw) * 100,
    bas: ((y1 - vy) / vh) * 100,
  };
}

/**
 * Cote posée à côté d'un objet de l'étagère : un trait fin à extrémités et la
 * mesure réelle en Space Mono, sur l'axe qui fixe sa taille sur la planche
 * (hauteur à droite de l'objet, ou longueur au-dessus). Placée dans la boîte
 * carrée de l'objet (position relative).
 */
export function CoteObjet({ slug, axe, valeur }: { slug: string; axe: "h" | "l"; valeur: number }) {
  const c = useCadre(slug);
  const style =
    axe === "h"
      ? { left: `calc(${c.droite}% + 7px)`, top: `${c.haut}%`, bottom: `${100 - c.bas}%` }
      : { left: `${c.gauche}%`, right: `${100 - c.droite}%`, top: `calc(${c.haut}% - 12px)` };
  return (
    <span aria-hidden="true" className="cote-objet" data-axe={axe} style={style}>
      <span className="cote-valeur">{valeur} mm</span>
    </span>
  );
}

/**
 * Le dessin coté de la fiche Auto & Moto : largeur au-dessus de l'objet,
 * hauteur à sa gauche, cotes réelles de dimensions_mm (comme le support
 * guidon de l'accueil). Placé dans la boîte carrée de l'objet.
 */
export function CotesDessin({ slug, largeur, hauteur }: { slug: string; largeur: number; hauteur: number }) {
  const c = useCadre(slug);
  return (
    <span aria-hidden="true" className="cotes-dessin">
      <span
        className="cote-l"
        style={{ left: `${c.gauche}%`, right: `${100 - c.droite}%`, top: `calc(${c.haut}% - 18px)` }}
      >
        <span>{mm(largeur)}</span>
      </span>
      <span
        className="cote-h"
        style={{ top: `${c.haut}%`, bottom: `${100 - c.bas}%`, left: `calc(${c.gauche}% - 18px)` }}
      >
        <span>{mm(hauteur)}</span>
      </span>
    </span>
  );
}
