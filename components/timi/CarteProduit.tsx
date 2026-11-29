import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { mediaProduit } from "@/lib/chemins";
import { formatPrix, LIBELLE_CATEGORIE, LIBELLE_VEHICULE } from "@/lib/format";
import type { Produit } from "@/lib/schemas/produit";
import type { CouleurFilament } from "@/lib/schemas/settings";
import { PastilleCouleur } from "./PastilleCouleur";

/** Image fixe d'un produit : le premier rendu publié, sinon l'aperçu SVG. */
export function imageProduit(p: Produit): string {
  return mediaProduit(p.slug, p.medias.rendus[0] ?? "apercu.svg");
}

/** Carte d'un produit dans la liste d'un univers (la vraie étagère arrive au lot 1). */
export function CarteProduit({
  produit,
  couleurs,
  prioritaire = false,
}: {
  produit: Produit;
  couleurs: CouleurFilament[];
  prioritaire?: boolean;
}) {
  const enfants = produit.univers === "enfants";
  const sousTitre = enfants
    ? LIBELLE_CATEGORIE[produit.categorie] ?? produit.categorie
    : [...new Set(produit.compat_vehicules.map((v) => LIBELLE_VEHICULE[v.type]))].join(", ");

  return (
    <li className="h-full">
      <Link
        href={`/${produit.univers}/produit/${produit.slug}/`}
        className={cn(
          "group flex h-full flex-col gap-3 rounded-2xl bg-card p-3 text-card-foreground sm:gap-4 transition-transform motion-safe:hover:-translate-y-1 sm:p-5",
          "bordure",
          !enfants && "hover:border-neon"
        )}
      >
        <div
          className={cn(
            "relative aspect-square overflow-hidden rounded-lg",
            enfants ? "bg-creme" : "bg-nuit"
          )}
        >
          <Image
            src={imageProduit(produit)}
            alt=""
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            priority={prioritaire}
            className="object-contain p-3 sm:p-4 motion-safe:transition-transform motion-safe:group-hover:scale-[1.03]"
          />
        </div>
        <div className="flex flex-1 flex-col gap-1">
          <span className={cn("font-mono text-xs font-bold uppercase", enfants ? "text-bleu" : "text-neon")}>
            {sousTitre}
          </span>
          <h2 className="text-base leading-tight font-bold sm:text-lg">{produit.nom}</h2>
          <div className="mt-auto flex items-end justify-between gap-3 pt-2">
            <span className={cn("font-mono text-base font-bold", !enfants && "text-neon")}>
              {formatPrix(produit.prix_dh)}
            </span>
            <span className="flex -space-x-1.5">
              <span className="masque">
                {couleurs.length} couleur{couleurs.length > 1 ? "s" : ""} : {couleurs.map((c) => c.nom).join(", ")}
              </span>
              {couleurs.slice(0, 5).map((c) => (
                <PastilleCouleur key={c.slug} hex={c.hex} nom={c.nom} taille="sm" decorative />
              ))}
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}
