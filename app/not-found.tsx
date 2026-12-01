import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { LINA, PrenomStrie } from "@/components/timi/Dessins";
import { Fleche } from "@/components/timi/Fleche";
import { Logo } from "@/components/timi/Logo";

/** Hauteur imprimée du prénom figé : les couches basses seulement. */
const ARRET = "62%";

export default function PageIntrouvable() {
  return (
    <div className="flex min-h-dvh flex-col gap-10 bg-papier p-5 text-encre sm:p-10">
      <Logo />
      <main className="mx-auto grid w-full max-w-[1200px] flex-1 content-center items-center gap-8 sm:gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
        {/* LINA figée à mi-impression : l'impression s'est arrêtée, la buse attend. */}
        <div aria-hidden="true" className="relative mx-auto w-full max-w-[440px] lg:order-2 lg:max-w-[560px]">
          <div className="opacity-[0.13] grayscale">
            <PrenomStrie id="introuvable-fantome" lettres={LINA} />
          </div>
          <div className="absolute inset-0" style={{ clipPath: `inset(${ARRET} -4% -8% -4%)` }}>
            <PrenomStrie id="introuvable" lettres={LINA} />
          </div>
          <span className="absolute right-[14%] left-[16%] border-t-2 border-bleu" style={{ top: ARRET }} />
        </div>

        <div className="flex flex-col items-start gap-5">
          <h1 className="text-[2.75rem] leading-[0.95] font-extrabold tracking-[-0.04em] text-balance sm:text-[4.75rem]">
            Cette page n&apos;a pas été imprimée.
          </h1>
          <p className="max-w-[560px] text-lg text-encre-douce">
            Le lien est peut-être ancien, ou l&apos;objet a quitté l&apos;étagère. Erreur 404.
          </p>
          <Link href="/" className={buttonVariants({ size: "lg" })}>
            Retour à l&apos;accueil
            <Fleche className="text-soleil" />
          </Link>
        </div>
      </main>
    </div>
  );
}
