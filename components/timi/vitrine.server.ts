import "server-only";
import { lireSettings, produitsPublies } from "@/lib/catalogue";
import { photoDetouree } from "@/lib/chemins";
import { formatPrix, LIBELLE_UNIVERS } from "@/lib/format";
import type { Produit } from "@/lib/schemas/produit";
import { echelleObjet, referencesUnivers } from "./boutique/vue.server";
import type { ObjetVitrine } from "./vitrine";

function couleurs(p: Produit): ObjetVitrine["couleurs"] {
  const filaments = lireSettings().filaments;
  const vues = new Map<string, { nom: string; hex: string }>();
  for (const m of p.materiaux) {
    for (const c of filaments[m]?.couleurs ?? []) {
      if (p.couleurs.includes(c.slug) && !vues.has(c.slug)) vues.set(c.slug, { nom: c.nom, hex: c.hex });
    }
  }
  return [...vues.values()];
}

/** Un produit tel que la vitrine le montre : sa photo principale détourée, son nom, son prix. */
export function objetVitrine(p: Produit, reference = referencesUnivers(produitsPublies()).get(p.univers) ?? 0): ObjetVitrine {
  const photo = photoDetouree(p.slug, p.medias.photos[0]);
  return {
    slug: p.slug,
    nom: p.nom,
    prix: formatPrix(p.prix_dh),
    univers: p.univers,
    libelleUnivers: LIBELLE_UNIVERS[p.univers],
    href: `/${p.univers}/produit/${p.slug}/`,
    image: photo.src,
    imageSrcSet: photo.srcSet,
    provisoire: p.photos_provisoires,
    hauteurMm: p.dimensions_mm[2],
    matiere: p.materiaux.join(", "),
    couleurs: couleurs(p),
    personnalisable: p.personnalisable,
    ...echelleObjet(p, reference),
  };
}

/** Objets publiés, dans l'ordre demandé ; un slug absent du catalogue est ignoré. */
export function objetsVitrine(slugs?: readonly string[]): ObjetVitrine[] {
  const tous = produitsPublies();
  const references = referencesUnivers(tous);
  const vue = (p: Produit) => objetVitrine(p, references.get(p.univers) ?? 0);
  if (!slugs) return tous.map(vue);
  return slugs.flatMap((s) => {
    const p = tous.find((x) => x.slug === s);
    return p ? [vue(p)] : [];
  });
}
