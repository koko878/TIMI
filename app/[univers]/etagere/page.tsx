import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BandeauReassurance } from "@/components/timi/BandeauReassurance";
import { EnTete } from "@/components/timi/EnTete";
import { PiedDePage } from "@/components/timi/PiedDePage";
import { Etagere } from "@/components/timi/boutique/Etagere";
import { vuesProduits } from "@/components/timi/boutique/vue.server";
import { lireSettings, produitsPublies } from "@/lib/catalogue";
import { LIBELLE_CATEGORIE, LIBELLE_UNIVERS, LIBELLE_VEHICULE } from "@/lib/format";
import { CATEGORIES, TYPES_VEHICULE, UNIVERS, universSchema, type Univers } from "@/lib/schemas/produit";

export const dynamicParams = false;

export function generateStaticParams() {
  return UNIVERS.map((univers) => ({ univers }));
}

/** Textes de l'étagère de chaque univers, au vouvoiement. */
const TEXTES: Record<Univers, { titre: string; intro: string; reassurance: string[]; filtres: string }> = {
  enfants: {
    titre: "L'étagère.",
    intro: "Prenez un objet pour le voir de près, choisissez sa couleur de filament, et il part chez vous.",
    reassurance: ["Paiement à la livraison", "Imprimé à la commande au Maroc", "Livraison au Maroc, modalités confirmées par téléphone"],
    filtres: "Filtrer par catégorie",
  },
  "auto-moto": {
    titre: "L'étagère.",
    intro: "Des pièces déjà conçues, imprimées en ASA ou en PETG. Filtrez par véhicule, prenez celle qu'il vous faut.",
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
    <div className={univers === "enfants" ? "vitrine enduit" : "vitrine enduit mur-ardoise"} data-boutique="">
      <EnTete univers={univers} courante={univers} />
      <main className="boutique-page">
        <h1 className="boutique-titre">{t.titre}</h1>
        <p className="boutique-chapo">{t.intro}</p>

        {produits.length > 0 ? (
          <Etagere univers={univers} produits={produits} filtres={filtres} libelleFiltres={t.filtres} />
        ) : (
          <p className="etagere-attente">L&apos;étagère se remplit : les premiers objets arrivent très bientôt.</p>
        )}
      </main>
      <BandeauReassurance elements={t.reassurance} className="univers-reassurance" />
      <PiedDePage />
    </div>
  );
}
