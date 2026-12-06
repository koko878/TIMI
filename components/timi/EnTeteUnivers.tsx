import Link from "next/link";
import { cn } from "@/lib/utils";
import { LIBELLE_UNIVERS } from "@/lib/format";
import type { Univers } from "@/lib/schemas/produit";
import { Fleche } from "./Fleche";
import { Logo } from "./Logo";
import { BoutonPanier } from "./panier/BoutonPanier";

/**
 * En-tête commun des pages de la boutique d'un univers : logo, badge
 * d'univers (émail zellige ou bleu nuit), lien retour et panier. Compact sur mobile : le lien retour n'y garde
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
            "rounded-full px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap sm:px-4 sm:py-2 sm:text-[15px]",
            univers === "enfants" ? "bg-zellige text-email" : "border border-metal/50 bg-nuit-claire text-givre"
          )}
        >
          <span className="max-sm:masque">Univers </span>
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
