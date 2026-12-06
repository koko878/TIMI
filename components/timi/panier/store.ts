import { CLE_PANIER, panierSchema, type LignePanier } from "@/lib/panier";

/**
 * Magasin du panier côté navigateur : localStorage["timi:panier:v1"], relu
 * sans confiance (panierSchema), synchronisé entre onglets. Si le stockage est
 * indisponible (navigation privée stricte), le panier vit en mémoire.
 */
const VIDE: LignePanier[] = [];
const abonnes = new Set<() => void>();
let cache: { brut: string | null; lignes: LignePanier[] } = { brut: null, lignes: VIDE };
let memoire: LignePanier[] | null = null;

function lireBrut(): string | null {
  try {
    return window.localStorage.getItem(CLE_PANIER);
  } catch {
    return null;
  }
}

export function lirePanier(): LignePanier[] {
  if (memoire) return memoire;
  const brut = lireBrut();
  if (brut === cache.brut) return cache.lignes;
  let lignes = VIDE;
  if (brut) {
    try {
      const res = panierSchema.safeParse(JSON.parse(brut));
      if (res.success) lignes = res.data;
    } catch {
      /* JSON illisible : panier vide */
    }
  }
  cache = { brut, lignes };
  return lignes;
}

export function lirePanierServeur(): LignePanier[] {
  return VIDE;
}

export function ecrirePanier(lignes: LignePanier[]): void {
  const brut = JSON.stringify(lignes);
  try {
    window.localStorage.setItem(CLE_PANIER, brut);
    memoire = null;
    cache = { brut, lignes };
  } catch {
    memoire = lignes;
  }
  abonnes.forEach((f) => f());
}

export function abonnerPanier(f: () => void): () => void {
  abonnes.add(f);
  const surStockage = (e: StorageEvent) => {
    if (e.key === CLE_PANIER || e.key === null) f();
  };
  window.addEventListener("storage", surStockage);
  return () => {
    abonnes.delete(f);
    window.removeEventListener("storage", surStockage);
  };
}
