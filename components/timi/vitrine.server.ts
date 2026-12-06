import "server-only";
import fs from "node:fs";
import path from "node:path";
import { lireSettings, produitsPublies } from "@/lib/catalogue";
import { mediaProduit } from "@/lib/chemins";
import { formatPrix, LIBELLE_UNIVERS } from "@/lib/format";
import type { Produit } from "@/lib/schemas/produit";
import type { ObjetVitrine } from "./vitrine";

const DOSSIER = path.join(process.cwd(), "public", "products");

function existe(slug: string, fichier: string): boolean {
  return fs.existsSync(path.join(DOSSIER, slug, fichier));
}

/**
 * Image fixe d'un produit pour la vitrine : le rendu WebP de l'Atelier
 * (apercu.webp, 1200 px, fond transparent, et sa variante -600) quand il est
 * publié, sinon la silhouette SVG provisoire.
 */
function image(p: Produit): Pick<ObjetVitrine, "image" | "imageSrcSet" | "rendu"> {
  const rendus = p.medias.rendus;
  const webp = rendus.find((r) => r.endsWith(".webp") && !/-\d+\.webp$/.test(r) && existe(p.slug, r));
  if (webp) {
    const petit = webp.replace(/\.webp$/, "-600.webp");
    const srcSet = existe(p.slug, petit)
      ? `${mediaProduit(p.slug, petit)} 600w, ${mediaProduit(p.slug, webp)} 1200w`
      : null;
    return { image: mediaProduit(p.slug, webp), imageSrcSet: srcSet, rendu: true };
  }
  return { image: mediaProduit(p.slug, rendus[0] ?? "apercu.svg"), imageSrcSet: null, rendu: false };
}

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

export function objetVitrine(p: Produit): ObjetVitrine {
  const glb = p.medias.glb && existe(p.slug, p.medias.glb) ? mediaProduit(p.slug, p.medias.glb) : null;
  return {
    slug: p.slug,
    nom: p.nom,
    prix: formatPrix(p.prix_dh),
    univers: p.univers,
    libelleUnivers: LIBELLE_UNIVERS[p.univers],
    href: `/${p.univers}/produit/${p.slug}/`,
    glb,
    hauteurMm: p.dimensions_mm[2],
    matiere: p.materiaux.join(", "),
    couleurs: couleurs(p),
    personnalisable: p.personnalisable,
    ...image(p),
  };
}

/** Objets publiés, dans l'ordre demandé ; un slug absent du catalogue est ignoré. */
export function objetsVitrine(slugs?: readonly string[]): ObjetVitrine[] {
  const tous = produitsPublies();
  if (!slugs) return tous.map(objetVitrine);
  return slugs.flatMap((s) => {
    const p = tous.find((x) => x.slug === s);
    return p ? [objetVitrine(p)] : [];
  });
}
