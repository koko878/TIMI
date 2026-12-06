"use client";

/*
 * Adapté de Lumina Interactive List (21st.dev) : la navigation à fines lignes
 * de progression qui avance seule et s'arrête au survol ou au focus.
 * Adaptation TIMI : chaque ligne est une couche d'impression ; la ligne active
 * se remplit pendant que l'objet reste dans la niche. Pas de gsap, pas de
 * three r128 : une animation CSS et un événement de fin suffisent. La bulle
 * d'émail et le titre lettre par lettre de Lumina vivent dans la niche
 * (components/timi/Niche3D.tsx et components/timi/vitrine.css).
 */

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export type LigneProgression = { id: string; libelle: string };

export function LignesProgression({
  lignes,
  actif,
  onChoisir,
  onFin,
  duree,
  enPause,
  libelle,
  className,
}: {
  lignes: readonly LigneProgression[];
  actif: string;
  onChoisir: (id: string) => void;
  /** Appelé quand la ligne active est pleine : passer à la suivante. */
  onFin: () => void;
  /** Temps de pose d'un objet, en millisecondes. */
  duree: number;
  /** Survol, focus, mouvement réduit ou hors écran : la ligne s'arrête. */
  enPause: boolean;
  libelle: string;
  className?: string;
}) {
  return (
    <ul aria-label={libelle} className={cn("lignes-progression", className)} data-pause={enPause || undefined}>
      {lignes.map((l) => {
        const on = l.id === actif;
        return (
          <li key={l.id}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => onChoisir(l.id)}
              className="ligne-progression"
            >
              <span className="masque">{l.libelle}</span>
              <span
                aria-hidden="true"
                className="ligne-remplie"
                key={on ? `${l.id}-on` : l.id}
                data-on={on || undefined}
                style={{ "--duree-pose": `${duree}ms` } as CSSProperties}
                onAnimationEnd={on ? onFin : undefined}
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
