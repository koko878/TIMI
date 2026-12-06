"use client";

import { mediaProduit } from "@/lib/chemins";
import { cn } from "@/lib/utils";
import type { Univers } from "@/lib/schemas/produit";
import { useSilhouette } from "./Silhouettes";

/** « apercu.webp » → « apercu-600.webp » (variante légère publiée par l'Atelier). */
function variante600(image: string): string | null {
  return image.endsWith(".webp") && !/-\d+\.webp$/.test(image) ? image.replace(/\.webp$/, "-600.webp") : null;
}

/**
 * L'objet lui-même, sans décor : la silhouette de l'aperçu SVG recolorée à la
 * couleur de filament choisie, ou l'image fixe publiée (rendu WebP) telle quelle.
 * Décoratif par défaut : le nom de l'objet est porté par le contrôle parent.
 * `petit` : vignette (panier, reçu), servie depuis la variante de 600 px.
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
  petit = false,
}: {
  slug: string;
  univers: Univers;
  image: string;
  couleur?: string;
  alt?: string;
  prioritaire?: boolean;
  className?: string;
  style?: React.CSSProperties;
  petit?: boolean;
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
      src={mediaProduit(slug, (petit && variante600(image)) || image)}
      onError={(e) => {
        // Variante légère absente : on revient à l'image publiée.
        const complet = mediaProduit(slug, image);
        if (petit && e.currentTarget.src !== new URL(complet, window.location.href).href) e.currentTarget.src = complet;
      }}
      alt={alt}
      decoding="async"
      loading={prioritaire ? "eager" : "lazy"}
      fetchPriority={prioritaire ? "high" : undefined}
      className={cn("block object-contain", className)}
      style={style}
    />
  );
}
