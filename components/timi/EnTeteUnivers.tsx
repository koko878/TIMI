import Link from "next/link";
import { cn } from "@/lib/utils";
import { LIBELLE_UNIVERS } from "@/lib/format";
import type { Univers } from "@/lib/schemas/produit";
import { Fleche } from "./Fleche";
import { Logo } from "./Logo";
import { BoutonPanier } from "./panier/BoutonPanier";

/**
 * En-tête commun des pages d'un univers : logo, badge d'univers, lien retour
 * et panier (maquettes Étagère). Compact sur mobile : le lien retour n'y garde
 * que sa flèche, son libellé restant annoncé.
 */
export function EnTeteUnivers({
  univers,
  retour = { href: "/", label: "Changer d'univers" },
  panier = true,
}: {
  univers: Univers;
  retour?: { href: string; label: string };
  panier?: boolean;
}) {
  return (
    <header className="mx-auto flex max-w-[1360px] items-center justify-between gap-3 px-4 py-4 sm:gap-4 sm:px-10 sm:py-[22px]">
      <div className="flex min-w-0 items-center gap-3 sm:gap-5">
        <Logo univers={univers} />
        <span
          className={cn(
            "rounded-full px-3.5 py-1.5 text-sm font-bold whitespace-nowrap sm:px-4 sm:py-2 sm:text-[15px]",
            univers === "enfants" ? "bordure bg-soleil text-encre" : "bg-neon text-nuit"
          )}
        >
          <span className="max-[379px]:masque">Univers </span>
          {LIBELLE_UNIVERS[univers]}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
        <Link
          href={retour.href}
          className="inline-flex size-[46px] items-center justify-center gap-2 rounded-full border-(length:--border-width) border-input text-[15px] font-semibold transition-colors hover:bg-muted sm:h-[46px] sm:w-auto sm:px-[18px]"
        >
          <Fleche sens="gauche" className="size-4" />
          <span className="max-sm:masque">{retour.label}</span>
        </Link>
        {panier && <BoutonPanier univers={univers} />}
      </div>
    </header>
  );
}
