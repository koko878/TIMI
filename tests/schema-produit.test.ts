/**
 * Catalogue (content/products/*.json) et schéma produit (SPEC § 3.1, règles non négociables 4 et 5).
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { photoDeCouleur, produitSchema, UNIVERS, type ProduitEntree } from "@/lib/schemas/produit";
import { settingsSchema } from "@/lib/schemas/settings";

const RACINE = process.cwd();
const DIR = path.join(RACINE, "content/products");
const fichiers = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith(".json")).sort() : [];
const settings = settingsSchema.parse(JSON.parse(fs.readFileSync(path.join(RACINE, "content/settings.json"), "utf8")));
const lire = (f: string) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"));

describe("catalogue content/products", () => {
  it("contient des produits", () => {
    expect(fichiers.length).toBeGreaterThan(0);
  });

  it.each(UNIVERS)("au moins 3 produits publiés dans l'univers %s", (u) => {
    const n = fichiers.map((f) => produitSchema.parse(lire(f))).filter((p) => p.publie && p.univers === u).length;
    expect(n).toBeGreaterThanOrEqual(3);
  });
});

describe.each(fichiers)("content/products/%s", (fichier) => {
  const res = produitSchema.safeParse(lire(fichier));

  it("passe produitSchema", () => {
    expect(res.success, res.success ? "" : res.error.message).toBe(true);
  });

  if (!res.success) return;
  const p = res.data;

  it("slug = nom du fichier", () => {
    expect(p.slug).toBe(fichier.replace(/\.json$/, ""));
  });

  it("couleurs présentes dans les filaments de ses matériaux (settings)", () => {
    const dispo = new Set(p.materiaux.flatMap((m) => settings.filaments[m]?.couleurs.map((c) => c.slug) ?? []));
    const absentes = p.couleurs.filter((c) => !dispo.has(c));
    expect(absentes).toEqual([]);
  });

  it("les médias référencés existent dans public/products/<slug>/", () => {
    const dossier = path.join(RACINE, "public/products", p.slug);
    const variantes = (f: string) => [f, ...["-800", "-fond", "-600"].map((v) => f.replace(/\.webp$/, `${v}.webp`))];
    const refs = p.medias.photos.flatMap(variantes);
    const manquants = refs.filter((f) => !fs.existsSync(path.join(dossier, f)));
    expect(manquants).toEqual([]);
  });
});

describe("produitSchema : cas négatifs", () => {
  const base: ProduitEntree = {
    slug: "dragon-articule",
    nom: "Dragon articulé",
    univers: "enfants",
    categorie: "jouets",
    type: "etagere",
    prix_dh: 99,
    description: "Un dragon articulé imprimé d'une seule pièce.",
    materiaux: ["PLA"],
    couleurs: ["vert"],
    dimensions_mm: [200, 60, 30],
    medias: { photos: ["photo-1.webp", "photo-2.webp"], photos_couleur: { vert: "photo-1.webp" } },
    compat_vehicules: [],
    options: [],
    droits_confirmes: { le: "2026-11-29", par: "hamza" },
    publie: true,
  };
  const baseMoto: ProduitEntree = {
    ...base,
    slug: "support-telephone-moto",
    nom: "Support téléphone moto",
    univers: "auto-moto",
    categorie: "supports",
    materiaux: ["ASA"],
    couleurs: ["noir"],
    medias: { photos: ["photo-1.webp"], photos_couleur: { noir: 1 } },
    compat_vehicules: [{ type: "moto" }],
  };

  it("les bases sont valides", () => {
    expect(produitSchema.safeParse(base).success).toBe(true);
    expect(produitSchema.safeParse(baseMoto).success).toBe(true);
  });

  it("univers Enfants en PETG refusé", () => {
    const r = produitSchema.safeParse({ ...base, materiaux: ["PETG"] });
    expect(r.success).toBe(false);
  });

  it("univers Enfants en PLA + PETG refusé", () => {
    const r = produitSchema.safeParse({ ...base, materiaux: ["PLA", "PETG"] });
    expect(r.success).toBe(false);
  });

  it("catégorie inconnue refusée (et catégorie d'un autre univers)", () => {
    expect(produitSchema.safeParse({ ...base, categorie: "armes" }).success).toBe(false);
    expect(produitSchema.safeParse({ ...base, categorie: "supports" }).success).toBe(false);
  });

  it("auto-moto sans véhicule refusé", () => {
    expect(produitSchema.safeParse({ ...baseMoto, compat_vehicules: [] }).success).toBe(false);
    const { compat_vehicules: _omis, ...sans } = baseMoto;
    expect(produitSchema.safeParse(sans).success).toBe(false);
  });

  it("personnalisable sans options refusé", () => {
    expect(produitSchema.safeParse({ ...base, personnalisable: true, options: [] }).success).toBe(false);
    expect(
      produitSchema.safeParse({
        ...base,
        personnalisable: true,
        options: [{ type: "texte", id: "prenom", label: "Prénom", max: 12 }],
      }).success,
    ).toBe(true);
  });

  it.each(["Dragon-Articule", "dragon_articule", "dragon articule", "-dragon", "dragon-", "dragon--articule", ""])(
    "slug invalide refusé : %j",
    (slug) => {
      expect(produitSchema.safeParse({ ...base, slug }).success).toBe(false);
    },
  );

  it("droits_confirmes absent refusé", () => {
    const { droits_confirmes: _omis, ...sans } = base;
    expect(produitSchema.safeParse(sans).success).toBe(false);
  });

  it("champ inconnu refusé : les données d'impression et les coûts restent à l'atelier", () => {
    expect(produitSchema.safeParse({ ...base, impression: { duree: 180 } }).success).toBe(false);
    expect(produitSchema.safeParse({ ...base, cout_dh: 12 }).success).toBe(false);
    expect(produitSchema.safeParse({ ...base, medias: { ...base.medias, glb: "modele.glb" } }).success).toBe(false);
  });

  it("média avec chemin de dossier refusé", () => {
    const r = produitSchema.safeParse({ ...base, medias: { ...base.medias, photos: ["../photo-1.webp"] } });
    expect(r.success).toBe(false);
  });

  it("aucune photo refusé, et ni modèle 3D ni rendu comme photo", () => {
    expect(produitSchema.safeParse({ ...base, medias: { photos: [] } }).success).toBe(false);
    expect(produitSchema.safeParse({ ...base, medias: { photos: ["modele.glb"] } }).success).toBe(false);
    expect(produitSchema.safeParse({ ...base, medias: { photos: ["apercu.webp"] } }).success).toBe(false);
  });

  it("photos_couleur : couleur hors catalogue ou photo inconnue refusée", () => {
    const avec = (photos_couleur: Record<string, string | number>) =>
      produitSchema.safeParse({ ...base, medias: { ...base.medias, photos_couleur } }).success;
    expect(avec({ vert: 2 })).toBe(true);
    expect(avec({ vert: 3 })).toBe(false);
    expect(avec({ vert: "photo-9.webp" })).toBe(false);
    expect(avec({ lilas: "photo-1.webp" })).toBe(false);
  });

  it("photoDeCouleur : par fichier ou par position, sinon null", () => {
    const p = produitSchema.parse({ ...base, medias: { ...base.medias, photos_couleur: { vert: 2 } } });
    expect(photoDeCouleur(p, "vert")).toBe("photo-2.webp");
    expect(photoDeCouleur(produitSchema.parse(base), "vert")).toBe("photo-1.webp");
    expect(photoDeCouleur(p, "bleu")).toBeNull();
  });
});
