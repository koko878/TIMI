import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BandeauReassurance } from "@/components/timi/BandeauReassurance";
import { EnTeteUnivers } from "@/components/timi/EnTeteUnivers";
import { Etagere } from "@/components/timi/boutique/Etagere";
import { vuesProduits } from "@/components/timi/boutique/vue.server";
import { lireSettings, produitsPublies } from "@/lib/catalogue";
import { LIBELLE_CATEGORIE, LIBELLE_UNIVERS, LIBELLE_VEHICULE } from "@/lib/format";
import { CATEGORIES, TYPES_VEHICULE, UNIVERS, universSchema, type Univers } from "@/lib/schemas/produit";

export const dynamicParams = false;

export function generateStaticParams() {
  return UNIVERS.map((univers) => ({ univers }));
}

/** Textes des maquettes EnfantsEtagere et MotoEtagere, au vouvoiement. */
const TEXTES: Record<Univers, { titre: string; intro: string; reassurance: string[]; filtres: string }> = {
  enfants: {
    titre: "L'étagère.",
    intro: "Prenez un objet sur l'étagère pour le voir de près, choisissez sa couleur, et il part chez vous.",
    reassurance: ["Paiement à la livraison", "Imprimé à la commande au Maroc", "Livraison partout au Maroc"],
    filtres: "Filtrer par catégorie",
  },
  "auto-moto": {
    titre: "L'atelier.",
    intro: "Des pièces déjà conçues, imprimées en ASA ou PETG. Filtrez par véhicule et prenez celle qu'il vous faut.",
    reassurance: ["Paiement à la livraison", "Imprimé à la commande au Maroc", "Aucune pièce de sécurité"],
    filtres: "Filtrer par véhicule",
  },
};

function lireUnivers(brut: string): Univers {
  const res = universSchema.safeParse(brut);
  if (!res.success) notFound();
  return res.data;
}

export async function generateMetadata({ params }: PageProps<"/[univers]/etagere">): Promise<Metadata> {
  const univers = lireUnivers((await params).univers);
  return {
    title: `Étagère ${LIBELLE_UNIVERS[univers]}`,
    description: TEXTES[univers].intro,
  };
}

export default async function PageEtagere({ params }: PageProps<"/[univers]/etagere">) {
  const univers = lireUnivers((await params).univers);
  const t = TEXTES[univers];
  const produits = vuesProduits(produitsPublies(univers), lireSettings());
  const filtres =
    univers === "enfants"
      ? CATEGORIES.enfants.map((c) => ({ cle: c, label: LIBELLE_CATEGORIE[c] ?? c }))
      : TYPES_VEHICULE.map((v) => ({ cle: v, label: LIBELLE_VEHICULE[v] ?? v }));

  return (
    <div data-boutique="">
      <EnTeteUnivers univers={univers} retour={{ href: `/${univers}/`, label: "Retour" }} />
      <main className="mx-auto max-w-[1360px] px-4 pt-3 sm:px-10 sm:pt-6">
        <h1 className="mb-3 text-[52px] leading-[0.95] font-extrabold tracking-[-2px] sm:text-[76px] sm:tracking-[-3px]">
          {t.titre}
        </h1>
        <p className="mb-6 max-w-[620px] text-lg leading-[1.45] text-muted-foreground sm:mb-8 sm:text-xl auto-moto:text-acier-clair">
          {t.intro}
        </p>

        {produits.length > 0 ? (
          <Etagere univers={univers} produits={produits} filtres={filtres} libelleFiltres={t.filtres} />
        ) : (
          <p className="bordure mb-12 rounded-lg bg-card p-6 text-lg">
            L&apos;étagère se remplit : les premiers objets arrivent très bientôt.
          </p>
        )}

        <BandeauReassurance elements={t.reassurance} encadre />
      </main>
    </div>
  );
}
