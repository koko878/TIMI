import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Fleche } from "@/components/strata/Fleche";
import { Logo } from "@/components/strata/Logo";

export default function PageIntrouvable() {
  return (
    <div className="flex min-h-dvh flex-col gap-10 bg-papier p-5 text-encre sm:p-10">
      <Logo />
      <main className="flex flex-1 flex-col items-start justify-center gap-5">
        <span className="font-mono text-[13px] font-bold text-bleu">ERREUR 404</span>
        <h1 className="text-[52px] leading-[0.95] font-extrabold tracking-[-2px] sm:text-[76px] sm:tracking-[-3px]">
          Cette page n&apos;a pas été imprimée.
        </h1>
        <p className="max-w-[560px] text-lg text-encre-douce">
          Le lien est peut-être ancien, ou l&apos;objet a quitté l&apos;étagère.
        </p>
        <Link href="/" className={buttonVariants({ size: "lg" })}>
          Retour à l&apos;accueil
          <Fleche className="text-soleil" />
        </Link>
      </main>
    </div>
  );
}
