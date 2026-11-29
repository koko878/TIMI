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
