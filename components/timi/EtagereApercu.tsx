import Image from "next/image";
import { cn } from "@/lib/utils";
import { mediaProduit } from "@/lib/chemins";
import { formatPrix } from "@/lib/format";
import type { Produit, Univers } from "@/lib/schemas/produit";

/**
 * Un rayon de la vraie étagère : les premiers objets publiés de l'univers,
 * posés sur une planche striée de couches, avec leur nom et leur prix.
 * Décoratif dans un lien qui mène au catalogue complet.
 */
export function EtagereApercu({ produits, univers }: { produits: readonly Produit[]; univers: Univers }) {
  const enfants = univers === "enfants";
  const rayon = produits.slice(0, 3);
  if (rayon.length === 0) return null;

  return (
    <div aria-hidden="true" className="flex flex-col">
      <div className="relative z-10 -mb-[3%] grid grid-cols-3 items-end gap-2 px-1 sm:gap-5 sm:px-3">
        {rayon.map((p) => (
          <Image
            key={p.slug}
            src={mediaProduit(p.slug, p.medias.rendus[0] ?? "apercu.svg")}
            alt=""
            width={240}
            height={240}
            className="mx-auto aspect-square w-full max-w-[10rem] object-contain motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out motion-safe:group-hover:-translate-y-1"
          />
        ))}
      </div>
      <div
        className={cn(
          "couches h-3.5 rounded-full",
          enfants ? "border-2 border-encre bg-creme-fonce" : "border border-trait-fort bg-surface-2"
        )}
      />
      <div className="mt-3 grid grid-cols-3 gap-2 px-1 text-center sm:gap-5 sm:px-3">
        {rayon.map((p) => (
          <div key={p.slug} className="flex flex-col items-center gap-0.5">
            <span className="text-[13px] leading-tight font-semibold sm:text-[15px]">{p.nom}</span>
            <span className={cn("font-mono text-[13px] font-bold sm:text-sm", enfants ? "text-encre" : "text-neon")}>
              {formatPrix(p.prix_dh)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
