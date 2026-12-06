/**
 * Pose de présentation (rotation Y du plateau de Scene3D, en radians) des objets
 * dont la silhouette ne se lit que sous un angle. Fusée : de face, hublot devant,
 * les deux ailerons avant écartés comme des jambes et le troisième caché derrière ;
 * de trois quarts, un aileron se présente de face et la fusée devient une
 * bouteille. Lune : le croissant presque de face (de profil, ce n'est qu'une
 * tranche). Les autres objets partent du trois-quarts du plateau.
 *
 * Partagée par la niche de la vitrine (Niche3D) et celle de la fiche (NicheFiche).
 */
export const POSES: Readonly<Record<string, number>> = { "fusee-tirelire": 0, "veilleuse-lune": -0.3 };

/**
 * Pose de repos dans la niche de la fiche : celle de l'alvéole de l'étagère (l'aperçu
 * WebP, `CADRAGE` d'atelier/apercus/generer.mjs), pour que le modèle 3D prenne la place
 * de l'image sans changer d'angle. Dragon : couché de trois-quarts, la tête vers le
 * visiteur. Sans entrée ici, la fiche reprend la pose de la vitrine (`POSES`).
 */
const POSES_FICHE: Readonly<Record<string, number>> = {
  "dragon-articule": -1.05,
  "clips-carenage-x10": -0.3,
  "support-telephone-guidon": -0.5,
};

export function poseFiche(slug: string): number | undefined {
  return POSES_FICHE[slug] ?? POSES[slug];
}

/**
 * Oscillation de la fiche autour de la pose de repos (radians, environ ±35°) : l'objet se
 * montre sans tourner le dos, et la caméra cadre ce seul balayage au lieu d'un tour complet.
 */
export const OSCILLATION_FICHE = 0.6;
