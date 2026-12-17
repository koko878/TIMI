import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BandeauReassurance } from "@/components/timi/BandeauReassurance";
import { EnTete } from "@/components/timi/EnTete";
import { Fleche } from "@/components/timi/Fleche";
import { PiedDePage } from "@/components/timi/PiedDePage";
import { FicheProduit } from "@/components/timi/boutique/FicheProduit";
import { vuesProduits } from "@/components/timi/boutique/vue.server";
import { lireSettings, produitsPublies } from "@/lib/catalogue";
import { mediaProduit, variantePhoto } from "@/lib/chemins";
import { universSchema } from "@/lib/schemas/produit";

export const dynamicParams = false;

/** Une page statique par produit publié, pour le référencement et le partage. */
export function generateStaticParams() {
  return produitsPublies().map((p) => ({ univers: p.univers, slug: p.slug }));
}

async function lireVue(params: Promise<{ univers: string; slug: string }>) {
  const { univers: brut, slug } = await params;
  const univers = universSchema.safeParse(brut);
  if (!univers.success) notFound();
  // Les vues de tout l'univers : l'échelle relative est calculée sur l'ensemble.
  const vue = vuesProduits(produitsPublies(univers.data), lireSettings()).find((p) => p.slug === slug);
  if (!vue) notFound();
  return vue;
}

export async function generateMetadata({ params }: PageProps<"/[univers]/produit/[slug]">): Promise<Metadata> {
  const p = await lireVue(params);
  const description = p.description.slice(0, 160);
  return {
    title: p.nom,
    description,
    openGraph: {
      title: p.nom,
      description,
      type: "website",
      locale: "fr_MA",
      // Partage : la photo principale sur fond chaux (un fond transparent s'affiche mal dans les aperçus de lien).
      images: [mediaProduit(p.slug, variantePhoto(p.photos[0].fichier, "fond"))],
    },
  };
}

export default async function PageProduit({ params }: PageProps<"/[univers]/produit/[slug]">) {
  const p = await lireVue(params);
  const enfants = p.univers === "enfants";

  return (
    <div className={enfants ? "vitrine enduit" : "vitrine enduit mur-ardoise"} data-boutique="">
      <EnTete univers={p.univers} courante={p.univers} />
      <main className="boutique-page boutique-page-produit">
        <Link href={`/${p.univers}/etagere/`} className="lien-retour">
          <Fleche sens="gauche" className="size-4" />
          {enfants ? "Tous les objets de l'étagère" : "Toutes les pièces de l'étagère"}
        </Link>
        <article>
          <FicheProduit produit={p} mode="page" titreId="titre-produit" />
        </article>
      </main>
      <BandeauReassurance
        className="univers-reassurance"
        elements={
          enfants
            ? ["Paiement à la livraison", "Imprimé à la commande au Maroc", "Livraison au Maroc, modalités confirmées par téléphone"]
            : ["Paiement à la livraison", "Imprimé à la commande au Maroc", "Aucune pièce de sécurité"]
        }
      />
      <PiedDePage />
    </div>
  );
}
