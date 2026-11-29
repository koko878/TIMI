import Link from "next/link";
import { cn } from "@/lib/utils";
import { MARQUE } from "@/lib/marque";
import type { Univers } from "@/lib/schemas/produit";

/** Les trois couches du logo, aux couleurs de l'univers (maquettes Main, Enfants, Moto). */
const COUCHES: Record<Univers | "accueil", [string, string, string]> = {
  accueil: ["bg-rose", "bg-soleil", "bg-encre"],
  enfants: ["bg-rose", "bg-soleil", "bg-encre"],
  "auto-moto": ["bg-neon", "bg-acier-fonce", "bg-craie"],
};

export function Logo({ univers, className }: { univers?: Univers; className?: string }) {
  const [a, b, c] = COUCHES[univers ?? "accueil"];
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2.5 rounded-md text-[22px] font-extrabold tracking-[-0.5px] sm:text-[26px]", className)}
    >
      <span aria-hidden="true" className="flex flex-col gap-[3px]">
        <span className={cn("h-1.5 w-7 rounded-[3px]", a)} />
        <span className={cn("h-1.5 w-[22px] rounded-[3px]", b)} />
        <span className={cn("h-1.5 w-7 rounded-[3px]", c)} />
      </span>
      {MARQUE.nom}
      <span className="masque"> – accueil</span>
    </Link>
  );
}
