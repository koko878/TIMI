"use client";

import { mediaProduit } from "@/lib/chemins";
import { cn } from "@/lib/utils";
import type { Univers } from "@/lib/schemas/produit";
import { useSilhouette } from "./Silhouettes";

/**
 * L'objet lui-même, sans décor : la silhouette de l'aperçu SVG recolorée à la
 * couleur de filament choisie, ou l'image fixe publiée (rendu WebP) telle quelle.
 * Décoratif par défaut : le nom de l'objet est porté par le contrôle parent.
 */
export function ObjetVisuel({
  slug,
  univers,
  image,
  couleur,
  alt = "",
  prioritaire = false,
  className,
  style,
}: {
  slug: string;
  univers: Univers;
  image: string;
  couleur?: string;
  alt?: string;
  prioritaire?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const s = useSilhouette(slug);

  if (s && couleur) {
    const motif = univers === "enfants" ? "url(#timi-couches)" : "url(#timi-couches-m)";
    return (
      <svg
        viewBox={s.viewBox}
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={cn("block overflow-visible", className)}
        style={style}
      >
        {s.chemins.map((d) => (
          <g key={d}>
            <path
              d={d}
              fill={couleur}
              stroke={s.trait}
              strokeWidth={s.epaisseur}
              strokeLinejoin="round"
              style={{ transition: "fill 240ms cubic-bezier(0.16, 1, 0.3, 1)" }}
            />
            <path d={d} fill={motif} />
          </g>
        ))}
      </svg>
    );
  }

  return (
    // Image fixe du catalogue (SVG ou WebP) : next/image n'apporte rien en export non optimisé.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={mediaProduit(slug, image)}
      alt={alt}
      decoding="async"
      loading={prioritaire ? "eager" : "lazy"}
      fetchPriority={prioritaire ? "high" : undefined}
      className={cn("block object-contain", className)}
      style={style}
    />
  );
}
