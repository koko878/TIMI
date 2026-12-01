import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BandeauReassurance } from "@/components/timi/BandeauReassurance";
import { EnTeteUnivers } from "@/components/timi/EnTeteUnivers";
import { Fleche } from "@/components/timi/Fleche";
import { FicheProduit } from "@/components/timi/boutique/FicheProduit";
import { vuesProduits } from "@/components/timi/boutique/vue.server";
import { lireSettings, produitsPublies } from "@/lib/catalogue";
import { mediaProduit } from "@/lib/chemins";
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
      images: p.image.endsWith(".svg") ? undefined : [mediaProduit(p.slug, p.image)],
    },
  };
}

export default async function PageProduit({ params }: PageProps<"/[univers]/produit/[slug]">) {
  const p = await lireVue(params);
  const enfants = p.univers === "enfants";

  return (
    <div data-boutique="">
      <EnTeteUnivers univers={p.univers} retour={{ href: `/${p.univers}/etagere/`, label: "L'étagère" }} />
      <main className="mx-auto max-w-[1360px] px-4 pt-1 sm:px-10 sm:pt-4">
        <Link
          href={`/${p.univers}/etagere/`}
          className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-full text-[15px] font-semibold underline-offset-4 hover:underline sm:mb-6"
        >
          <Fleche sens="gauche" className="size-4" />
          {enfants ? "Tous les objets de l'étagère" : "Toutes les pièces de l'atelier"}
        </Link>
        <article className="mb-12 sm:mb-16">
          <FicheProduit produit={p} mode="page" titreId="titre-produit" />
        </article>
        <BandeauReassurance
          encadre
          elements={
            enfants
              ? ["Paiement à la livraison", "Imprimé à la commande au Maroc", "Livraison partout au Maroc"]
              : ["Paiement à la livraison", "Imprimé à la commande au Maroc", "Aucune pièce de sécurité"]
          }
        />
      </main>
    </div>
  );
}
