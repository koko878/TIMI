/**
 * Chemins des fichiers de public/ avec le basePath du déploiement.
 *
 * next/link et le bundle préfixent eux-mêmes le basePath, mais pas l'attribut
 * src d'une <img> ni celui de next/image (voir la doc basePath, section Images).
 * Toute URL vers public/ passe donc par asset().
 */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

export function asset(chemin: string): string {
  return `${BASE_PATH}/${chemin.replace(/^\/+/, "")}`;
}

/** Média d'un produit : public/products/<slug>/<fichier>. */
export function mediaProduit(slug: string, fichier: string): string {
  return asset(`products/${slug}/${fichier}`);
}

/**
 * Variantes d'une photo préparée par atelier/photos/preparer.py :
 * « photo-1.webp » (1600 px, détourée), « -800 » (800 px, détourée),
 * « -fond » (1600 px, fond chaux), « -600 » (600 px, fond chaux).
 */
export type VariantePhoto = "800" | "fond" | "600";

export function variantePhoto(fichier: string, variante: VariantePhoto): string {
  return fichier.replace(/\.webp$/, `-${variante}.webp`);
}

/** Photo détourée prête pour une <img> : la variante légère en src, les deux tailles en srcset. */
export function photoDetouree(slug: string, fichier: string): { src: string; srcSet: string } {
  const leger = mediaProduit(slug, variantePhoto(fichier, "800"));
  return { src: leger, srcSet: `${leger} 800w, ${mediaProduit(slug, fichier)} 1600w` };
}
