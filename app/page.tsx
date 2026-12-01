import Link from "next/link";
import { BandeauReassurance } from "@/components/timi/BandeauReassurance";
import { EtoileImprimee, LINA, PrenomStrie, SupportGuidonCote } from "@/components/timi/Dessins";
import { Fleche } from "@/components/timi/Fleche";
import { Impression } from "@/components/timi/Impression";
import { Logo } from "@/components/timi/Logo";
import { trouverProduit } from "@/lib/catalogue";
import { formatPrix } from "@/lib/format";
import { MARQUE } from "@/lib/marque";

/**
 * Accueil : la thèse, puis les deux univers (maquette design/maquettes/Main.dc.html).
 * Chaque panneau montre un objet qui se fabrique sous les yeux : le prénom LINA
 * s'imprime couche par couche, le support guidon se trace et se cote.
 */
export default function Accueil() {
  // Le support guidon dessiné est le vrai produit du catalogue : son prix en vient.
  const support = trouverProduit("auto-moto", "support-telephone-guidon");

  return (
    <div className="flex min-h-dvh flex-col bg-papier text-encre">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 pt-4 sm:px-8 sm:pt-6 lg:px-10">
        <div className="flex items-baseline gap-3">
          <Logo />
          <span className="text-[15px] font-semibold text-encre-douce sm:text-base">{MARQUE.signature}</span>
        </div>
        <nav aria-label="Informations">
          <Link
            href="/comment-ca-marche/"
            className="inline-flex min-h-11 items-center rounded-full px-1 text-[15px] font-semibold underline decoration-rose hover:decoration-encre sm:text-base"
          >
            Comment ça marche
          </Link>
        </nav>
      </header>

      <main className="flex flex-1 flex-col gap-5 px-3 pt-5 pb-3 sm:gap-6 sm:px-5 sm:pt-8 sm:pb-5">
        <div className="flex flex-col gap-3 px-1 sm:px-3 lg:flex-row lg:items-end lg:justify-between lg:gap-12 lg:px-5">
          <h1 className="text-[2.75rem] leading-[0.95] font-extrabold tracking-[-0.04em] sm:text-[4rem] lg:text-[5.5rem]">
            Votre idée devient un objet.
          </h1>
          <p className="max-w-[36ch] text-[17px] leading-snug text-encre-douce sm:text-lg lg:pb-2 lg:text-right">
            Imprimé en 3D à la commande, au Maroc. Vous payez à la livraison.
          </p>
        </div>

        <div className="flex flex-1 flex-col gap-3 sm:gap-4 lg:min-h-[600px] lg:flex-row">
          {/* Univers Enfants */}
          <Link
            href="/enfants/"
            data-univers="enfants"
            className="group relative isolate flex min-h-[40svh] flex-1 flex-col gap-4 overflow-hidden rounded-[28px] bg-soleil p-5 text-encre sm:rounded-geant sm:p-10 lg:p-12"
          >
            <EtoileImprimee
              id="accueil"
              className="absolute top-4 right-5 w-11 rotate-12 sm:top-9 sm:right-12 sm:w-[4.5rem]"
            />
            <span
              aria-hidden="true"
              className="absolute top-[58%] left-[7%] hidden size-14 rounded-full border-3 border-encre bg-bleu couches lg:block"
            />
            <div className="flex flex-1 items-center justify-center pt-4 sm:pt-6">
              <Impression
                couches={30}
                duree={1700}
                buse="#141414"
                className="w-full max-w-[34rem] motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:-translate-y-1.5"
              >
                <PrenomStrie id="lina" lettres={LINA} />
              </Impression>
            </div>
            <div className="relative flex flex-col items-start gap-2 sm:gap-4">
              <h2 className="text-[2.5rem] leading-[0.95] font-extrabold tracking-[-0.035em] sm:text-[4rem] lg:text-[5rem]">
                Enfants
              </h2>
              <p className="max-w-[30rem] text-base leading-[1.45] sm:text-xl">
                Jouets, déco de chambre, prénoms lumineux et créations faites à partir de leurs dessins.
              </p>
              <span className="mt-2 inline-flex min-h-12 items-center gap-3 rounded-full bg-encre px-6 text-[17px] font-semibold text-white sm:min-h-14 sm:px-7 sm:text-lg">
                Entrer dans l&apos;univers
                <Fleche className="size-5 text-soleil motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
              </span>
            </div>
          </Link>

          {/* Univers Auto & Moto. Le focus est tracé en encre : il se pose sur le papier. */}
          <Link
            href="/auto-moto/"
            data-univers="auto-moto"
            className="group grille relative isolate flex min-h-[40svh] flex-1 flex-col gap-4 overflow-hidden rounded-[28px] bg-nuit p-5 text-craie [--grille-trait:rgb(198_255_61/0.09)] [--ring:#141414] sm:rounded-geant sm:p-10 lg:p-12"
          >
            <div className="flex flex-1 flex-col items-center justify-center gap-3 pt-2">
              <Impression
                mode="trace"
                duree={1400}
                delai={450}
                className="w-[min(100%,15rem)] sm:w-[min(100%,26rem)]"
              >
                <SupportGuidonCote />
              </Impression>
              {support && (
                <p className="text-sm text-acier-clair sm:text-[15px]">
                  {support.nom}, <span className="font-mono font-bold text-neon">{formatPrix(support.prix_dh)}</span>
                </p>
              )}
            </div>
            <div className="relative flex flex-col items-start gap-2 sm:gap-4">
              <h2 className="text-[2.5rem] leading-[0.95] font-extrabold tracking-[-0.035em] sm:text-[4rem] lg:text-[5rem]">
                Auto &amp; Moto
              </h2>
              <p className="max-w-[30rem] text-base leading-[1.45] text-acier-clair sm:text-xl">
                Accessoires, pièces introuvables et pièces conçues sur-mesure pour votre véhicule.
              </p>
              <span className="mt-2 inline-flex min-h-12 items-center gap-3 rounded-full bg-neon px-6 text-[17px] font-semibold text-nuit sm:min-h-14 sm:px-7 sm:text-lg">
                Entrer dans l&apos;univers
                <Fleche className="size-5 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        </div>
      </main>

      <footer className="px-4 pt-2 pb-6 sm:pb-8">
        <BandeauReassurance elements={["Paiement à la livraison", "Livraison partout au Maroc", "Aperçu 3D avant impression"]}>
          <Link href="/comment-ca-marche/" className="underline decoration-rose hover:decoration-encre">
            Comment ça marche
          </Link>
        </BandeauReassurance>
      </footer>
    </div>
  );
}
