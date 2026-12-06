import Link from "next/link";
import { useId } from "react";
import { cn } from "@/lib/utils";
import { MARQUE } from "@/lib/marque";
import type { Univers } from "@/lib/schemas/produit";
import { KHATAM } from "./Khatam";

/**
 * Logo TIMI : un khatam d'émail dont la moitié basse est imprimée, couche par
 * couche (stries de blanc d'émail). Vert zellige sur la chaux, bleu nuit et
 * métal dans l'univers Auto & Moto.
 */
export function Logo({
  univers,
  signature = false,
  className,
}: {
  univers?: Univers;
  /** Affiche « ThinkIt MakeIt » à côté du nom (masquée sous 360 px). */
  signature?: boolean;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const nuit = univers === "auto-moto";
  return (
    <Link
      href="/"
      className={cn("logo inline-flex min-h-11 items-center gap-2.5 rounded-sm no-underline", className)}
    >
      <svg viewBox="0 0 40 40" aria-hidden="true" className="size-[30px] shrink-0 sm:size-[34px]">
        <defs>
          <clipPath id={`k-${id}`}>
            <path d={KHATAM} />
          </clipPath>
        </defs>
        <path d={KHATAM} fill={nuit ? "#2a4560" : "#0e5a47"} />
        <g clipPath={`url(#k-${id})`} stroke={nuit ? "#aeb5bb" : "#f5f1e8"} strokeWidth="1.1" opacity=".9">
          <path d="M0 22.5h40M0 26h40M0 29.5h40M0 33h40M0 36.5h40" />
        </g>
        <path d={KHATAM} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
      <span className="font-titre text-[22px] leading-none font-bold tracking-[-0.02em] sm:text-2xl">{MARQUE.nom}</span>
      {signature && (
        <span className="logo-signature border-l border-current/30 pl-2.5 text-[12.5px] leading-tight opacity-80 max-[359px]:hidden sm:text-[13px]">
          {MARQUE.signature}
        </span>
      )}
      <span className="masque"> – accueil</span>
    </Link>
  );
}
