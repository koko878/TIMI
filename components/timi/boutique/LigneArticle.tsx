"use client";

import { Trash2 } from "lucide-react";
import { formatPrix } from "@/lib/format";
import { cleLigne, type LignePanier } from "@/lib/panier";
import { cn } from "@/lib/utils";
import { ObjetVisuel } from "./ObjetVisuel";
import { Quantite } from "./Quantite";
import "./boutique.css";

/** Une ligne d'articles (tiroir, demande, reçu), modifiable ou non. */
export function LigneArticle({
  ligne,
  onQuantite,
  onRetirer,
  className,
}: {
  ligne: LignePanier;
  onQuantite?: (cle: string, q: number) => void;
  onRetirer?: (cle: string) => void;
  className?: string;
}) {
  const cle = cleLigne(ligne);
  const enfants = ligne.univers === "enfants";
  return (
    <li className={cn("flex gap-3.5 sm:gap-4", className)} data-testid="ligne-panier" data-cle={cle}>
      <div
        className={cn(
          "grid size-[76px] shrink-0 place-items-center rounded-2xl sm:size-[84px]",
          enfants ? "bordure bg-creme" : "grille border border-trait bg-nuit"
        )}
        style={enfants ? { backgroundColor: `color-mix(in srgb, ${ligne.couleur.hex} 16%, #fffdf6)` } : undefined}
      >
        <ObjetVisuel
          slug={ligne.slug}
          univers={ligne.univers}
          image={ligne.image}
          couleur={ligne.couleur.hex}
          className="size-[64%]"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[17px] leading-tight font-bold">{ligne.nom}</span>
          <span className="shrink-0 font-mono text-[15px] font-bold tabular-nums">
            {formatPrix(ligne.prix_unitaire_dh * ligne.quantite)}
          </span>
        </div>
        <span className="flex flex-wrap items-center gap-x-2 text-[15px] text-muted-foreground">
          <span
            aria-hidden="true"
            className="inline-block size-3.5 shrink-0 rounded-full border-2 border-foreground/70"
            style={{ backgroundColor: ligne.couleur.hex }}
          />
          {ligne.couleur.nom} · {ligne.materiau}
          {!onQuantite && <> · quantité {ligne.quantite}</>}
        </span>
        {onQuantite && (
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <Quantite
              taille="sm"
              valeur={ligne.quantite}
              nom={ligne.nom}
              onChange={(q) => onQuantite(cle, q)}
            />
            {onRetirer && (
              <button
                type="button"
                onClick={() => onRetirer(cle)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[15px] font-semibold text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
              >
                <Trash2 aria-hidden="true" className="size-4" />
                Retirer<span className="masque"> {ligne.nom}</span>
              </button>
            )}
          </div>
        )}
        {onQuantite && ligne.quantite > 1 && (
          <span className="font-mono text-[13px] text-muted-foreground tabular-nums">
            {formatPrix(ligne.prix_unitaire_dh)} l&apos;unité
          </span>
        )}
      </div>
    </li>
  );
}
