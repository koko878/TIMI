import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LIBELLE_UNIVERS } from "@/lib/format";
import type { Univers } from "@/lib/schemas/produit";
import { Fleche } from "./Fleche";
import { Logo } from "./Logo";

/** En-tête commun des pages d'un univers : logo, badge d'univers, lien retour. */
export function EnTeteUnivers({
  univers,
  retour = { href: "/", label: "Changer d'univers" },
}: {
  univers: Univers;
  retour?: { href: string; label: string };
}) {
  return (
    <header className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-10 sm:py-[22px]">
      <div className="flex flex-wrap items-center gap-3 sm:gap-5">
        <Logo univers={univers} />
        <span
          className={cn(
            "rounded-full px-4 py-2 text-sm font-bold sm:text-[15px]",
            univers === "enfants" ? "bordure bg-soleil text-encre" : "bg-neon text-nuit"
          )}
        >
          Univers {LIBELLE_UNIVERS[univers]}
        </span>
      </div>
      <Link href={retour.href} className={buttonVariants({ variant: "outline" })}>
        <Fleche sens="gauche" className="size-4" />
        {retour.label}
      </Link>
    </header>
  );
}
