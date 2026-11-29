import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { BandeauReassurance } from "@/components/strata/BandeauReassurance";
import { imageProduit } from "@/components/strata/CarteProduit";
import { EnTeteUnivers } from "@/components/strata/EnTeteUnivers";
import { PastilleCouleur } from "@/components/strata/PastilleCouleur";
import { lireSettings, produitsPublies, trouverProduit } from "@/lib/catalogue";
import { couleursProduit } from "@/lib/couleurs";
import { formatDimensions, formatPrix, LIBELLE_CATEGORIE, LIBELLE_VEHICULE } from "@/lib/format";
import { cn } from "@/lib/utils";
import { universSchema, type CompatVehicule, type Produit } from "@/lib/schemas/produit";

export const dynamicParams = false;

/** Une page statique par produit publié, pour le référencement et le partage. */
export function generateStaticParams() {
  return produitsPublies().map((p) => ({ univers: p.univers, slug: p.slug }));
}

function lireProduit(params: { univers: string; slug: string }): Produit {
  const univers = universSchema.safeParse(params.univers);
  const produit = univers.success ? trouverProduit(univers.data, params.slug) : undefined;
  if (!produit) notFound();
  return produit;
}

export async function generateMetadata({ params }: PageProps<"/[univers]/produit/[slug]">): Promise<Metadata> {
  const p = lireProduit(await params);
  return {
    title: p.nom,
    description: p.description.slice(0, 160),
    openGraph: { title: p.nom, description: p.description.slice(0, 160), type: "website", locale: "fr_MA" },
  };
}

function libelleVehicule(v: CompatVehicule): string {
  const base = [LIBELLE_VEHICULE[v.type], v.marque, v.modele].filter(Boolean).join(" ");
  if (v.annee_min && v.annee_max) return `${base} (${v.annee_min} à ${v.annee_max})`;
  if (v.annee_min) return `${base} (depuis ${v.annee_min})`;
  if (v.annee_max) return `${base} (jusqu'à ${v.annee_max})`;
  return base;
}

export default async function PageProduit({ params }: PageProps<"/[univers]/produit/[slug]">) {
  const p = lireProduit(await params);
  const couleurs = couleursProduit(p, lireSettings());
  const enfants = p.univers === "enfants";
  const [l, w, h] = p.dimensions_mm;

  return (
    <>
      <EnTeteUnivers univers={p.univers} retour={{ href: `/${p.univers}/`, label: "Retour" }} />
      <main className="mx-auto max-w-[1360px] px-4 pt-2 sm:px-10 sm:pt-6">
        <article
          className={cn(
            "bordure mb-12 flex flex-col gap-8 rounded-[28px] p-5 sm:rounded-panneau sm:p-10 lg:flex-row lg:gap-10",
            enfants ? "bg-background" : "bg-card"
          )}
        >
          <div
            className={cn(
              "relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-[22px] sm:rounded-[28px] lg:max-w-[560px] lg:flex-1",
              enfants ? "bg-bleu-pale" : "grille bg-nuit"
            )}
          >
            <Image
              src={imageProduit(p)}
              alt={`${p.nom}, aperçu`}
              fill
              priority
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-contain p-8"
            />
          </div>

          <div className="flex flex-col gap-5 lg:flex-1">
            <span className={cn("font-mono text-[13px] font-bold uppercase", enfants ? "text-bleu" : "text-neon")}>
              {LIBELLE_CATEGORIE[p.categorie] ?? p.categorie}
            </span>
            <h1 className="text-[40px] leading-none font-extrabold tracking-[-1.5px] sm:text-5xl">{p.nom}</h1>
            <p className={cn("font-mono text-[26px] font-bold", !enfants && "text-neon")}>{formatPrix(p.prix_dh)}</p>
            <p className="text-lg leading-normal text-muted-foreground">{p.description}</p>

            <dl className="grid gap-5">
              {couleurs.length > 0 && (
                <div>
                  <dt className="mb-2.5 font-bold">Couleurs disponibles</dt>
                  <dd>
                    <ul className="flex flex-wrap gap-x-4 gap-y-2.5">
                      {couleurs.map((c) => (
                        <li key={c.slug}>
                          <PastilleCouleur hex={c.hex} nom={c.nom} avecNom />
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <dt className="mb-1 font-bold">Matériau{p.materiaux.length > 1 ? "x" : ""}</dt>
                  <dd className="font-mono text-[15px]">{p.materiaux.join(", ")}</dd>
                </div>
                <div>
                  <dt className="mb-1 font-bold">Dimensions</dt>
                  <dd className="font-mono text-[15px]">
                    {l > 0 && w > 0 && h > 0 ? formatDimensions(p.dimensions_mm) : "À confirmer"}
                  </dd>
                </div>
                {p.age_min_ans !== undefined && (
                  <div>
                    <dt className="mb-1 font-bold">Âge</dt>
                    <dd className="font-mono text-[15px]">Dès {p.age_min_ans} ans</dd>
                  </div>
                )}
              </div>
              {p.compat_vehicules.length > 0 && (
                <div>
                  <dt className="mb-1 font-bold">Compatible avec</dt>
                  <dd>
                    <ul className="flex flex-wrap gap-2">
                      {p.compat_vehicules.map((v) => (
                        <li key={libelleVehicule(v)} className="rounded-full bg-muted px-3.5 py-1.5 text-[15px]">
                          {libelleVehicule(v)}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>

            <p className={cn("bordure mt-auto rounded-lg px-5 py-4 text-[15px] leading-normal", enfants ? "bg-card" : "bg-muted")}>
              Commande en ligne bientôt disponible. Ta demande sera confirmée par téléphone ou WhatsApp, et tu paies à la
              livraison.
            </p>
          </div>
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
    </>
  );
}
