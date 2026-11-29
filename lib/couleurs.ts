import type { Produit } from "./schemas/produit";
import type { CouleurFilament, Settings } from "./schemas/settings";

/**
 * Couleurs d'un produit, résolues dans content/settings.json.
 * Un même slug peut exister pour plusieurs filaments avec un hex différent
 * (le noir PLA et le noir PETG, par exemple) : on prend le premier matériau
 * du produit qui propose ce slug. Un slug inconnu est ignoré.
 */
export function couleursProduit(produit: Produit, settings: Settings): CouleurFilament[] {
  return produit.couleurs.flatMap((slug) => {
    for (const m of produit.materiaux) {
      const c = settings.filaments[m]?.couleurs.find((x) => x.slug === slug);
      if (c) return [c];
    }
    return [];
  });
}
