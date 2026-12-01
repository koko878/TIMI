import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Fleche } from "@/components/timi/Fleche";
import { Logo } from "@/components/timi/Logo";

export default function PageIntrouvable() {
  return (
    <div className="flex min-h-dvh flex-col gap-10 bg-papier p-5 text-encre sm:p-10">
      <Logo />
      <main className="flex flex-1 flex-col items-start justify-center gap-5">
        <h1 className="text-[2.75rem] leading-[0.95] font-extrabold tracking-[-0.04em] sm:text-[4.75rem]">
          Cette page n&apos;a pas été imprimée.
        </h1>
        <p className="max-w-[560px] text-lg text-encre-douce">
          Le lien est peut-être ancien, ou l&apos;objet a quitté l&apos;étagère. Erreur 404.
        </p>
        <Link href="/" className={buttonVariants({ size: "lg" })}>
          Retour à l&apos;accueil
          <Fleche className="text-soleil" />
        </Link>
      </main>
    </div>
  );
}
