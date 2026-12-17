/** Panier (lib/panier.ts) : fonctions pures et relecture du localStorage sans confiance. */
import { describe, expect, it } from "vitest";
import {
  QUANTITE_MAX,
  ajouter,
  changerQuantite,
  cleLigne,
  nombreArticles,
  panierSchema,
  reconcilier,
  retirer,
  totaux,
  type ReferencePanier,
} from "@/lib/panier";
import { formatTaille } from "@/lib/format";
import { boitier, ligne } from "./fixtures/lignes";

describe("cleLigne", () => {
  it("combine slug, couleur et matériau", () => {
    expect(cleLigne(ligne())).toBe("dragon-articule|rose-bonbon|PLA");
  });
});

describe("ajouter", () => {
  it("ajoute une nouvelle ligne sans muter l'entrée", () => {
    const avant: ReturnType<typeof ligne>[] = [];
    const apres = ajouter(avant, ligne());
    expect(apres).toHaveLength(1);
    expect(avant).toHaveLength(0);
  });

  it("fusionne la même clé en additionnant les quantités", () => {
    const l = ajouter(ajouter([], ligne({ quantite: 2 })), ligne({ quantite: 3 }));
    expect(l).toHaveLength(1);
    expect(l[0].quantite).toBe(5);
  });

  it("sépare les couleurs et matériaux différents", () => {
    let l = ajouter([], ligne());
    l = ajouter(l, ligne({ couleur: { slug: "bleu", nom: "Bleu", hex: "#3D5AFE" } }));
    l = ajouter(l, ligne({ materiau: "PETG" }));
    expect(l).toHaveLength(3);
    expect(nombreArticles(l)).toBe(3);
  });

  it(`plafonne à ${QUANTITE_MAX} à la fusion et à l'ajout`, () => {
    expect(QUANTITE_MAX).toBe(9);
    const l = ajouter(ajouter([], ligne({ quantite: 7 })), ligne({ quantite: 5 }));
    expect(l[0].quantite).toBe(9);
    expect(ajouter([], ligne({ quantite: 50 }))[0].quantite).toBe(9);
  });

  it("ignore une quantité nulle, négative ou non finie", () => {
    expect(ajouter([], ligne({ quantite: 0 }))).toEqual([]);
    expect(ajouter([], ligne({ quantite: -3 }))).toEqual([]);
    expect(ajouter([], ligne({ quantite: Number.NaN }))).toEqual([]);
  });

  it("tronque une quantité décimale", () => {
    expect(ajouter([], ligne({ quantite: 2.7 }))[0].quantite).toBe(2);
  });
});

describe("changerQuantite", () => {
  const cle = cleLigne(ligne());
  const base = [ligne({ quantite: 2 }), boitier(1)];

  it("fixe la quantité de la ligne visée seulement", () => {
    const l = changerQuantite(base, cle, 4);
    expect(l[0].quantite).toBe(4);
    expect(l[1].quantite).toBe(1);
  });

  it("ramène au-delà de 9 à 9", () => {
    expect(changerQuantite(base, cle, 42)[0].quantite).toBe(9);
  });

  it("retire la ligne si q <= 0", () => {
    expect(changerQuantite(base, cle, 0)).toEqual([base[1]]);
    expect(changerQuantite(base, cle, -1)).toEqual([base[1]]);
  });

  it("ne change rien pour une clé inconnue", () => {
    expect(changerQuantite(base, "inconnu|x|PLA", 3)).toEqual(base);
  });
});

describe("retirer", () => {
  it("retire la ligne de la clé et garde les autres", () => {
    const base = [ligne(), boitier()];
    expect(retirer(base, cleLigne(boitier()))).toEqual([ligne()]);
    expect(retirer(base, "absent")).toEqual(base);
  });
});

describe("totaux", () => {
  it("additionne prix × quantité et ajoute la livraison", () => {
    const l = [ligne({ quantite: 2 }), boitier(1)];
    expect(totaux(l, 20)).toEqual({ sous_total: 2 * 99 + 149, livraison: 20, total: 2 * 99 + 149 + 20 });
    expect(nombreArticles(l)).toBe(3);
  });

  it("livraison à 0 si le panier est vide", () => {
    expect(totaux([], 20)).toEqual({ sous_total: 0, livraison: 0, total: 0 });
    expect(nombreArticles([])).toBe(0);
  });
});

describe("panierSchema (localStorage non fiable)", () => {
  it("accepte un panier valide", () => {
    expect(panierSchema.safeParse([ligne(), boitier(3)]).success).toBe(true);
    expect(panierSchema.safeParse([]).success).toBe(true);
  });

  const corrompus: [string, unknown][] = [
    ["pas un tableau", { slug: "x" }],
    ["chaîne JSON", "[]"],
    ["null", null],
    ["quantité 0", [ligne({ quantite: 0 })]],
    ["quantité 10", [ligne({ quantite: 10 })]],
    ["quantité décimale", [ligne({ quantite: 1.5 })]],
    ["prix négatif", [ligne({ prix_unitaire_dh: -1 })]],
    ["prix en chaîne", [{ ...ligne(), prix_unitaire_dh: "99" }]],
    ["univers inconnu", [{ ...ligne(), univers: "maison" }]],
    ["matériau inconnu", [{ ...ligne(), materiau: "ABS" }]],
    ["slug avec chemin", [ligne({ slug: "../etc/passwd" })]],
    ["hex invalide", [ligne({ couleur: { slug: "rose", nom: "Rose", hex: "red" } })]],
    ["image avec chemin", [ligne({ image: "../../x.webp" })]],
    ["image javascript:", [ligne({ image: "javascript:alert(1)" })]],
    ["nom vide", [ligne({ nom: "   " })]],
    ["champ manquant", [(({ couleur: _c, ...reste }) => reste)(ligne())]],
    ["trop de lignes", Array.from({ length: 51 }, () => ligne())],
  ];
  it.each(corrompus)("rejette : %s", (_nom, donnees) => {
    expect(panierSchema.safeParse(donnees).success).toBe(false);
  });
});

describe("reconcilier", () => {
  const ref: ReferencePanier = {
    "dragon-articule": {
      univers: "enfants",
      nom: "Dragon articulé",
      prix_dh: 99,
      materiaux: {
        PLA: [
          { slug: "rose-bonbon", nom: "Rose bonbon", hex: "#FF5DA2" },
          { slug: "vert", nom: "Vert", hex: "#3DBE6E" },
        ],
      },
      photos_couleur: { "rose-bonbon": "photo-2.webp" },
      photo: "photo-1.webp",
    },
  };

  it("reprend prix, nom et photo du catalogue, jamais du stockage", () => {
    const [l] = reconcilier([ligne({ prix_unitaire_dh: 1, nom: "Truqué", image: "x.webp" })], ref);
    expect(l.prix_unitaire_dh).toBe(99);
    expect(l.nom).toBe("Dragon articulé");
    expect(l.image).toBe("photo-2.webp");
    expect(l.image_en_couleur).toBe(true);
  });

  it("ne prétend pas montrer la couleur quand aucune photo ne la montre", () => {
    const [l] = reconcilier([ligne({ couleur: { slug: "vert", nom: "Vert", hex: "#000000" }, image_en_couleur: true })], ref);
    expect(l.image).toBe("photo-1.webp");
    expect(l.image_en_couleur).toBe(false);
    expect(l.couleur.hex).toBe("#3DBE6E");
  });

  it("retire les lignes sans produit, matériau ou couleur au catalogue", () => {
    const l = reconcilier(
      [
        boitier(),
        ligne({ materiau: "PETG" }),
        ligne({ couleur: { slug: "lilas", nom: "Lilas", hex: "#B39DDB" } }),
      ],
      ref,
    );
    expect(l).toEqual([]);
  });

  it("renvoie le même tableau quand tout est déjà juste", () => {
    const lignes = [ligne({ image: "photo-2.webp", image_en_couleur: true })];
    expect(reconcilier(lignes, ref)).toBe(lignes);
  });
});

describe("formatTaille", () => {
  it("donne la plus grande cote en cm avec son sens", () => {
    expect(formatTaille([220, 70, 35])).toBe("22 cm de long");
    expect(formatTaille([95, 95, 180])).toBe("18 cm de haut");
    expect(formatTaille([150, 60, 150])).toBe("15 cm de haut");
    expect(formatTaille([20, 20, 25])).toBe("2,5 cm de haut");
    expect(formatTaille([40, 90, 30])).toBe("9 cm de large");
  });
});
