"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Signature TIMI : l'objet se construit sous vos yeux, couche par couche.
 *
 * - mode « couches » : révélation de bas en haut par clip-path, une couche à
 *   la fois, avec la buse (un trait) au front de la couche en cours ;
 * - mode « trace » : les tracés `.trace` (avec pathLength="1") se dessinent,
 *   puis les éléments `.trace-apres` (cotes, légendes) apparaissent.
 *
 * Le contenu est visible par défaut : sans JavaScript, l'animation CSS se joue
 * une fois au chargement ; avec prefers-reduced-motion, rien ne bouge. Le
 * script ne sert qu'à faire attendre un objet situé sous la ligne de flottaison
 * jusqu'à ce qu'il soit vu. Les styles sont dans app/globals.css.
 */
export function Impression({
  mode = "couches",
  couches = 28,
  duree = 1600,
  delai = 0,
  buse,
  className,
  style,
  children,
}: {
  mode?: "couches" | "trace";
  /** Nombre de couches visibles de la révélation (mode « couches »). */
  couches?: number;
  /** Durée en millisecondes. */
  duree?: number;
  /** Délai en millisecondes avant la première couche. */
  delai?: number;
  /** Couleur du trait de buse (mode « couches »), par défaut currentColor. */
  buse?: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Déjà à l'écran : l'impression a commencé avec la page, on n'y touche pas.
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    el.dataset.etat = "attente";
    const obs = new IntersectionObserver(
      (entrees) => {
        if (entrees.some((e) => e.isIntersecting)) {
          el.dataset.etat = "joue";
          obs.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-impression={mode}
      className={cn(className)}
      style={
        {
          "--duree": `${duree}ms`,
          "--delai": `${delai}ms`,
          ...(mode === "couches" ? { "--escalier": escalier(couches) } : null),
          ...(buse ? { "--buse": buse } : null),
          ...style,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}

/**
 * Fonction d'accélération en escalier : `couches` paliers égaux en hauteur,
 * dont les instants suivent un ralenti exponentiel (rapide au début, la
 * dernière couche se pose lentement). Calculée au rendu, donc présente dans
 * le HTML statique.
 */
function escalier(couches: number): string {
  const n = Math.max(2, Math.round(couches));
  const k = 6; // raideur de l'exponentielle
  const norme = 1 - 2 ** -k;
  const points: string[] = ["0 0%"];
  for (let i = 1; i <= n; i++) {
    const t = i === n ? 100 : (-Math.log2(1 - (i / n) * norme) / k) * 100;
    const avant = ((i - 1) / n).toFixed(4);
    const apres = (i / n).toFixed(4);
    const pct = `${t.toFixed(2)}%`;
    points.push(`${avant} ${pct}`, `${apres} ${pct}`);
  }
  return `linear(${points.join(", ")})`;
}
