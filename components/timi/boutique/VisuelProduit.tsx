"use client";

import dynamic from "next/dynamic";
import { Rotate3d } from "lucide-react";
import { useCallback, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { peutLancerLa3D } from "@/lib/webgl";
import { CotesDessin } from "./Cotes";
import { ObjetVisuel } from "./ObjetVisuel";
import { useSilhouette } from "./Silhouettes";
import type { ProduitVue } from "./types";

const sansAbonnement = () => () => {};

/** Chunk 3D séparé, jamais rendu côté serveur, demandé seulement si le produit a un GLB. */
const Visionneuse3D = dynamic(() => import("../Visionneuse3D"), { ssr: false, loading: () => null });

/**
 * Le grand visuel de la fiche : l'objet seul sur son plateau, à la couleur
 * choisie. Avec un GLB, la visionneuse 3D se charge à l'ouverture de la fiche
 * (chargement="ouverture") ou au premier geste (chargement="geste", page produit),
 * et l'image fixe reste affichée jusqu'à ce que le modèle soit prêt.
 */
export function VisuelProduit({
  produit,
  couleur,
  chargement,
  nomTransition,
  prioritaire = false,
}: {
  produit: ProduitVue;
  couleur: string;
  chargement: "ouverture" | "geste";
  /** view-transition-name de l'objet (passage planche → fiche). */
  nomTransition?: string;
  prioritaire?: boolean;
}) {
  const enfants = produit.univers === "enfants";
  const silhouette = useSilhouette(produit.slug);
  const [demande3D, setActif3D] = useState(false);
  // À l'ouverture de la fiche, la 3D ne se lance seule que si l'appareil a un vrai rendu WebGL.
  const capable3D = useSyncExternalStore(sansAbonnement, peutLancerLa3D, () => false);
  const actif3D = demande3D || (chargement === "ouverture" && capable3D);
  const [pret3D, setPret3D] = useState(false);
  const surPret = useCallback(() => setPret3D(true), []);
  const avec3D = produit.glb !== null;

  return (
    <figure className="flex flex-col gap-2.5">
      <div
        data-testid="visuel-produit"
        className={cn(
          "relative isolate grid aspect-[5/4] w-full place-items-center overflow-hidden rounded-[28px] sm:aspect-square lg:aspect-[4/5]",
          enfants ? "bordure" : "grille border border-trait bg-nuit"
        )}
        style={{
          // Boîte de l'objet carrée (66 % du plus petit côté), pour y poser les cotes.
          containerType: "size",
          ...(enfants
            ? { backgroundColor: `color-mix(in srgb, ${couleur} 20%, #fffdf6)`, transition: "background-color 320ms ease-out" }
            : {}),
        }}
      >
        <div
          className={cn(
            "relative flex size-[66cqmin] items-end justify-center transition-opacity duration-300",
            pret3D && "opacity-0"
          )}
        >
          <span
            aria-hidden="true"
            className="absolute -bottom-2 left-1/2 h-4 w-[78%] -translate-x-1/2 rounded-[50%]"
            style={{
              background: enfants
                ? "radial-gradient(closest-side, rgb(0 0 0 / 0.24), transparent)"
                : "radial-gradient(closest-side, rgb(198 255 61 / 0.2), transparent)",
            }}
          />
          <ObjetVisuel
            slug={produit.slug}
            univers={produit.univers}
            image={produit.image}
            couleur={couleur}
            prioritaire={prioritaire}
            alt={`${produit.nom}, aperçu`}
            className="relative size-full"
            style={nomTransition ? { viewTransitionName: nomTransition } : undefined}
          />
          {!enfants && produit.cotes_mm && (
            <CotesDessin slug={produit.slug} largeur={produit.cotes_mm[0]} hauteur={produit.cotes_mm[2]} />
          )}
        </div>

        {avec3D && actif3D && (
          <div className="absolute inset-0">
            <Visionneuse3D url={produit.glb!} couleur={couleur} onPret={surPret} />
          </div>
        )}
        {avec3D && !actif3D && (
          <button
            type="button"
            onClick={() => setActif3D(true)}
            className="bouton-contour absolute right-4 bottom-4 min-h-11 bg-card/90 px-4 text-[15px]"
          >
            <Rotate3d aria-hidden="true" className="size-[18px]" />
            Faire tourner en 3D
          </button>
        )}
      </div>
      <figcaption className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-1 font-mono text-[13px] text-muted-foreground">
        <span>{avec3D ? (pret3D ? "Faites glisser pour tourner l'objet" : "Modèle 3D") : silhouette ? "Aperçu simplifié, rendu à venir" : "Rendu de l'objet"}</span>
        {produit.dimensions && <span className="tabular-nums">{produit.dimensions}</span>}
      </figcaption>
    </figure>
  );
}
