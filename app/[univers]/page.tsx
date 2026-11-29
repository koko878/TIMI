import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BandeauReassurance } from "@/components/strata/BandeauReassurance";
import { CarteProduit } from "@/components/strata/CarteProduit";
import { EnTeteUnivers } from "@/components/strata/EnTeteUnivers";
import { lireSettings, produitsPublies } from "@/lib/catalogue";
import { couleursProduit } from "@/lib/couleurs";
import { LIBELLE_UNIVERS } from "@/lib/format";
import { cn } from "@/lib/utils";
import { UNIVERS, universSchema, type Univers } from "@/lib/schemas/produit";

export const dynamicParams = false;

export function generateStaticParams() {
  return UNIVERS.map((univers) => ({ univers }));
}

/** Textes des maquettes EnfantsEtagere et MotoEtagere. */
const TEXTES: Record<Univers, { titre: string; intro: string; reassurance: string[] }> = {
  enfants: {
    titre: "L'étagère.",
    intro: "Prends un objet sur l'étagère pour le voir de près, choisis sa couleur, et il part chez toi.",
    reassurance: ["Paiement à la livraison", "Imprimé à la commande au Maroc", "Livraison partout au Maroc"],
  },
  "auto-moto": {
    titre: "L'atelier.",
    intro: "Des pièces déjà conçues, imprimées en ASA ou PETG. Choisis celle qu'il te faut pour ton véhicule.",
    reassurance: ["Paiement à la livraison", "Imprimé à la commande au Maroc", "Aucune pièce de sécurité"],
  },
};

function lireUnivers(brut: string): Univers {
  const res = universSchema.safeParse(brut);
  if (!res.success) notFound();
  return res.data;
}

export async function generateMetadata({ params }: PageProps<"/[univers]">): Promise<Metadata> {
  const univers = lireUnivers((await params).univers);
  return {
    title: `Univers ${LIBELLE_UNIVERS[univers]}`,
    description: TEXTES[univers].intro,
  };
}

export default async function PageUnivers({ params }: PageProps<"/[univers]">) {
  const univers = lireUnivers((await params).univers);
  const produits = produitsPublies(univers);
  const settings = lireSettings();
  const t = TEXTES[univers];

  return (
    <>
      <EnTeteUnivers univers={univers} />
      <main className="mx-auto max-w-[1360px] px-4 pt-4 sm:px-10 sm:pt-6">
        <span className={cn("font-mono text-[13px] font-bold", univers === "enfants" ? "text-bleu" : "text-neon")}>
          01 · SUR ÉTAGÈRE
        </span>
        <h1 className="mt-2.5 mb-3 text-[52px] leading-[0.95] font-extrabold tracking-[-2px] sm:text-[76px] sm:tracking-[-3px]">
          {t.titre}
        </h1>
        <p className="mb-8 max-w-[640px] text-lg leading-[1.45] text-muted-foreground sm:mb-12 sm:text-xl">{t.intro}</p>

        {produits.length > 0 ? (
          <ul aria-label="Produits" className="mb-12 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {produits.map((p, i) => (
              <CarteProduit key={p.slug} produit={p} couleurs={couleursProduit(p, settings)} prioritaire={i < 2} />
            ))}
          </ul>
        ) : (
          <p className="bordure mb-12 rounded-lg bg-card p-6 text-lg">
            L&apos;étagère se remplit : les premiers objets arrivent très bientôt.
          </p>
        )}

        <BandeauReassurance elements={t.reassurance} encadre />
      </main>
    </>
  );
}
