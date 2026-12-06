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
