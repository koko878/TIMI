"use client";

import { Minus, Plus } from "lucide-react";
import { QUANTITE_MAX } from "@/lib/panier";
import { cn } from "@/lib/utils";

/** Sélecteur de quantité 1 à 9 (maquettes Étagère), cibles de 44 px au moins. */
export function Quantite({
  valeur,
  onChange,
  nom,
  min = 1,
  taille = "md",
  className,
}: {
  valeur: number;
  onChange: (q: number) => void;
  /** Nom de l'objet, pour des libellés explicites hors contexte (« Retirer un Dragon articulé »). */
  nom?: string;
  min?: number;
  taille?: "sm" | "md";
  className?: string;
}) {
  const de = nom ? ` ${nom}` : "";
  const bouton = cn(
    "grid shrink-0 place-items-center rounded-full transition-colors outline-none hover:bg-muted focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent",
    taille === "md" ? "size-[50px]" : "size-11"
  );
  return (
    <div
      role="group"
      aria-label={`Quantité${de}`}
      className={cn(
        "bordure inline-flex shrink-0 items-center rounded-full enfants:bg-card auto-moto:[--border:#3a4046] auto-moto:bg-nuit",
        className
      )}
    >
      <button
        type="button"
        className={bouton}
        aria-label={`Retirer un${de}`}
        disabled={valeur <= min}
        onClick={() => onChange(Math.max(min, valeur - 1))}
      >
        <Minus aria-hidden="true" className="size-[18px]" strokeWidth={2.5} />
      </button>
      <output aria-live="polite" className="min-w-7 text-center text-lg font-bold tabular-nums">
        {valeur}
      </output>
      <button
        type="button"
        className={bouton}
        aria-label={`Ajouter un${de}`}
        disabled={valeur >= QUANTITE_MAX}
        onClick={() => onChange(Math.min(QUANTITE_MAX, valeur + 1))}
      >
        <Plus aria-hidden="true" className="size-[18px]" strokeWidth={2.5} />
      </button>
    </div>
  );
}
