"use client";

import { ShoppingBag } from "lucide-react";
import type { Univers } from "@/lib/schemas/produit";
import { usePanier } from "./FournisseurPanier";

/** Bouton du panier dans l'en-tête, avec le compteur d'articles. */
export function BoutonPanier({ univers }: { univers?: Univers }) {
  const { nombre, pret, ouvrir } = usePanier();
  const n = pret ? nombre : 0;
  return (
    <button
      type="button"
      onClick={() => ouvrir(univers)}
      aria-label={n > 0 ? `Panier, ${n} article${n > 1 ? "s" : ""}` : "Panier, vide"}
      aria-haspopup="dialog"
      data-testid="bouton-panier"
      className="bouton-rond relative"
    >
      <ShoppingBag aria-hidden="true" className="size-5" strokeWidth={1.75} />
      {n > 0 && (
        <span
          key={n}
          aria-hidden="true"
          data-testid="compteur-panier"
          className="compteur"
        >
          {n}
        </span>
      )}
    </button>
  );
}
