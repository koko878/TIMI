import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Fleche } from "@/components/timi/Fleche";
import { Logo } from "@/components/timi/Logo";
import { Atelier } from "./Atelier";

export const metadata: Metadata = {
  title: "Comment ça marche",
  description:
    "L'atelier TIMI en cinq postes : commande, design 3D, validation, impression et livraison. Sur étagère ou sur-mesure, paiement à la livraison.",
};

/** L'atelier en cinq postes (maquette design/maquettes/CommentCaMarche.dc.html). */
export default function CommentCaMarche() {
  return (
    <div className="min-h-dvh bg-papier pb-16 text-encre sm:pb-20">
      <header className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-10 sm:py-[22px]">
        <Logo />
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          <Fleche sens="gauche" className="size-4" />
          Accueil
        </Link>
      </header>

      <main className="mx-auto max-w-[1360px] px-4 pt-3 sm:px-10 sm:pt-6">
        <h1 className="mb-3 text-[2.75rem] leading-[0.95] font-extrabold tracking-[-0.04em] sm:text-[4.75rem]">
          De votre idée à votre porte.
        </h1>
        <p className="mb-7 max-w-[44ch] text-lg leading-[1.45] text-encre-douce sm:mb-8 sm:text-xl">
          Notre atelier en cinq postes. Choisissez votre parcours, puis un poste pour voir qui fait quoi.
        </p>

        <Atelier />

        <nav aria-label="Univers" className="mt-8 flex flex-wrap items-center gap-3 sm:mt-10">
          <Link
            href="/enfants/"
            className="inline-flex min-h-13 items-center gap-2.5 rounded-full border-2 border-encre bg-soleil px-6 font-bold"
          >
            Univers Enfants
            <Fleche />
          </Link>
          <Link
            href="/auto-moto/"
            className="inline-flex min-h-13 items-center gap-2.5 rounded-full border-2 border-nuit bg-nuit px-6 font-bold text-neon"
          >
            Univers Auto &amp; Moto
            <Fleche />
          </Link>
        </nav>
      </main>
    </div>
  );
}
