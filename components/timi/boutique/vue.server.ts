import "server-only";
import fs from "node:fs";
import path from "node:path";
import { formatDimensions, LIBELLE_CATEGORIE, LIBELLE_VEHICULE } from "@/lib/format";
import { mediaProduit } from "@/lib/chemins";
import { lireProduits } from "@/lib/catalogue";
import type { CompatVehicule, Produit } from "@/lib/schemas/produit";
import type { Materiau, Settings } from "@/lib/schemas/settings";
import type { ProduitVue, Silhouette, Silhouettes } from "./types";

const INDICATION: Record<Materiau, string> = {
  PLA: "rigide, mat",
  PETG: "intérieur, robuste",
  ASA: "extérieur, anti-UV",
  TPU: "souple",
};

/** Plus petite taille affichée : en dessous, l'objet ne se lit plus sur la planche. */
const ECHELLE_MIN = 0.4;

function libelleVehicule(v: CompatVehicule): string {
  const base = [LIBELLE_VEHICULE[v.type], v.marque, v.modele].filter(Boolean).join(" ");
  if (v.annee_min && v.annee_max) return `${base} (${v.annee_min} à ${v.annee_max})`;
  if (v.annee_min) return `${base} (depuis ${v.annee_min})`;
  if (v.annee_max) return `${base} (jusqu'à ${v.annee_max})`;
  return base;
}

const DOSSIER_PRODUITS = path.join(process.cwd(), "public", "products");

/**
 * Image fixe : le rendu WebP de l'Atelier (1200 px et sa variante -600) quand
 * il est publié, sinon la première image du produit (silhouette SVG provisoire).
 */
function visuel(p: Produit): ProduitVue["visuel"] {
  const existe = (f: string) => fs.existsSync(path.join(DOSSIER_PRODUITS, p.slug, f));
  const webp = p.medias.rendus.find((r) => r.endsWith(".webp") && !/-\d+\.webp$/.test(r) && existe(r));
  if (webp) {
    const petit = webp.replace(/\.webp$/, "-600.webp");
    return existe(petit)
      ? {
          src: mediaProduit(p.slug, petit),
          srcSet: `${mediaProduit(p.slug, petit)} 600w, ${mediaProduit(p.slug, webp)} 1200w`,
          rendu: true,
        }
      : { src: mediaProduit(p.slug, webp), srcSet: null, rendu: true };
  }
  return { src: mediaProduit(p.slug, p.medias.rendus[0] ?? "apercu.svg"), srcSet: null, rendu: false };
}

/**
 * Couleur de l'aperçu, comme atelier/apercus/generer.mjs : la première couleur
 * du produit ; côté Auto & Moto, la première qui n'est pas noire.
 */
function couleurApercu(p: Produit): string {
  if (p.univers === "auto-moto") return p.couleurs.find((c) => c !== "noir") ?? p.couleurs[0];
  return p.couleurs[0];
}

/** Face avant d'un objet : la plus grande de sa largeur et de sa hauteur. */
function encombrement(p: Produit): number {
  const [l, , h] = p.dimensions_mm;
  return Math.max(l, h);
}

export function vueProduit(p: Produit, settings: Settings, reference: number): ProduitVue {
  const [l, w, h] = p.dimensions_mm;
  const types = [...new Set(p.compat_vehicules.map((v) => v.type))];
  const materiaux = p.materiaux
    .map((m) => ({
      materiau: m,
      indication: INDICATION[m],
      couleurs: p.couleurs.flatMap((slug) => settings.filaments[m]?.couleurs.filter((c) => c.slug === slug) ?? []),
    }))
    .filter((m) => m.couleurs.length > 0);
  const taille = encombrement(p);

  return {
    slug: p.slug,
    univers: p.univers,
    nom: p.nom,
    prix_dh: p.prix_dh,
    description: p.description,
    etiquette:
      p.univers === "enfants"
        ? LIBELLE_CATEGORIE[p.categorie] ?? p.categorie
        : types.map((t) => LIBELLE_VEHICULE[t] ?? t).join(" · "),
    filtres: p.univers === "enfants" ? [p.categorie] : types,
    dimensions: l > 0 && w > 0 && h > 0 ? formatDimensions(p.dimensions_mm) : null,
    cotes_mm: l > 0 && w > 0 && h > 0 ? [l, w, h] : null,
    age_min_ans: p.age_min_ans ?? null,
    vehicules: p.compat_vehicules.filter((v) => v.marque || v.modele || v.annee_min || v.annee_max).map(libelleVehicule),
    materiaux,
    image: p.medias.rendus[0] ?? "apercu.svg",
    glb: p.medias.glb ? mediaProduit(p.slug, p.medias.glb) : null,
    echelle: taille > 0 && reference > 0 ? Math.max(ECHELLE_MIN, Math.min(1, taille / reference)) : 1,
    agrandi: taille > 0 && reference > 0 && taille / reference < ECHELLE_MIN,
    personnalisable: p.personnalisable,
    visuel: visuel(p),
    vignettes: p.medias.vignettes,
    couleurApercu: couleurApercu(p),
    options: p.options.map((o) =>
      o.type === "texte"
        ? { label: o.label, supplement_dh: o.supplement_dh, valeurs: [] }
        : {
            label: o.label,
            supplement_dh: 0,
            valeurs: o.valeurs.map((v) => ({ label: v.label, supplement_dh: v.supplement_dh })),
          },
    ),
  };
}

/** Vues de tous les produits publiés d'une liste, à l'échelle du plus grand objet de leur univers. */
export function vuesProduits(produits: Produit[], settings: Settings): ProduitVue[] {
  const reference = new Map<string, number>();
  for (const p of produits) reference.set(p.univers, Math.max(reference.get(p.univers) ?? 0, encombrement(p)));
  return produits.map((p) => vueProduit(p, settings, reference.get(p.univers) ?? 0));
}

const DOSSIER = path.join(process.cwd(), "public", "products");

/**
 * Silhouettes des aperçus SVG provisoires, lues au build : elles permettent de
 * montrer l'objet dans la couleur de filament choisie (règle 2 : la bonne couleur).
 * Les rendus WebP de l'Atelier, eux, s'affichent tels quels.
 */
export function lireSilhouettes(): Silhouettes {
  const resultat: Silhouettes = {};
  for (const p of lireProduits()) {
    if (!p.publie) continue;
    const fichier = p.medias.rendus[0] ?? "apercu.svg";
    if (!fichier.endsWith(".svg")) continue;
    let svg: string;
    try {
      svg = fs.readFileSync(path.join(DOSSIER, p.slug, fichier), "utf8");
    } catch {
      continue;
    }
    const s = analyserSvg(svg);
    if (s) resultat[p.slug] = s;
  }
  return resultat;
}

function analyserSvg(svg: string): Silhouette | null {
  const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1] ?? "0 0 120 120";
  // Les chemins pleins (ceux qui portent un trait) ; les calques de motif sont redessinés.
  const chemins: string[] = [];
  let trait = "#141414";
  let epaisseur = 2.5;
  for (const m of svg.matchAll(/<path\b([^>]*)\/?>/g)) {
    const attrs = m[1];
    const d = /\sd="([^"]+)"/.exec(attrs)?.[1];
    if (!d || /fill="url\(/.test(attrs)) continue;
    chemins.push(d);
    trait = /stroke="([^"]+)"/.exec(attrs)?.[1] ?? trait;
    epaisseur = Number(/stroke-width="([^"]+)"/.exec(attrs)?.[1] ?? epaisseur);
  }
  if (chemins.length === 0) return null;
  // Boîte englobante approchée : les aperçus n'utilisent que des commandes absolues (M, L, Q, Z).
  const nombres = chemins.flatMap((d) => (d.match(/-?\d*\.?\d+/g) ?? []).map(Number));
  const xs = nombres.filter((_, i) => i % 2 === 0);
  const ys = nombres.filter((_, i) => i % 2 === 1);
  const [vx, vy, vw, vh] = viewBox.split(/[\s,]+/).map(Number);
  const boite: Silhouette["boite"] =
    xs.length > 0 && ys.length > 0
      ? [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
      : [vx, vy, vx + vw, vy + vh];
  return { viewBox, chemins, trait, epaisseur, boite };
}

export type { Silhouette };
