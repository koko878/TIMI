"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { peutLancerLa3D } from "@/lib/webgl";

const FilamentCurseur = dynamic(() => import("@/components/ui/filament-curseur"), { ssr: false, loading: () => null });

/**
 * Charge le filament qui suit le curseur seulement sur ordinateur (pointeur
 * fin, survol), avec un rendu WebGL matériel, sans mouvement réduit, et après le
 * chargement de la page : rien dans le bundle initial.
 */
export function FilamentDiffere({ couleurs }: { couleurs: string[] }) {
  const [actif, setActif] = useState(false);
  useEffect(() => {
    // Décoratif : jamais sur un rendu logiciel ni en économie de données (lib/webgl.ts).
    const ok =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      peutLancerLa3D();
    if (!ok) return;
    const t = window.setTimeout(() => setActif(true), 600);
    return () => window.clearTimeout(t);
  }, []);
  return actif ? <FilamentCurseur couleurs={couleurs} /> : null;
}
