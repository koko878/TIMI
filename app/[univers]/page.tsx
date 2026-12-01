import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { BandeauReassurance } from "@/components/timi/BandeauReassurance";
import { DessinEnfant, PieceSurMesure, PrenomStrie, SAM } from "@/components/timi/Dessins";
import { EnTeteUnivers } from "@/components/timi/EnTeteUnivers";
import { EtagereApercu } from "@/components/timi/EtagereApercu";
import { Fleche } from "@/components/timi/Fleche";
import { Impression } from "@/components/timi/Impression";
import { produitsPublies } from "@/lib/catalogue";
import { lienWhatsApp } from "@/lib/commande";
import { LIBELLE_UNIVERS } from "@/lib/format";
import { MARQUE } from "@/lib/marque";
import { cn } from "@/lib/utils";
import { UNIVERS, universSchema, type Univers } from "@/lib/schemas/produit";

export const dynamicParams = false;

export function generateStaticParams() {
  return UNIVERS.map((univers) => ({ univers }));
}

/** Textes des maquettes Enfants et Moto, reformulés au vouvoiement. */
const TEXTES: Record<
  Univers,
  {
    titre: string;
    intro: string;
    etagere: { titre: string; texte: string; action: string };
    perso: { titre: string; texte: string; action: string };
    reassurance: string[];
  }
> = {
  enfants: {
    titre: "On fait comment ?",
    intro: "Choisissez un objet prêt à imprimer, ou créez quelque chose qui n'existe que pour votre enfant.",
    etagere: {
      titre: "J'achète sur étagère",
      texte: "Jouets articulés, rangements, veilleuses : un prix fixe, vous choisissez la couleur, nous l'imprimons pour vous.",
      action: "Voir le catalogue",
    },
    perso: {
      titre: "Je personnalise",
      texte: "Ajoutez un prénom à un objet du catalogue, ou envoyez-nous un dessin, une idée : nous la créons de zéro.",
      action: "Créer mon objet",
    },
    reassurance: ["Paiement à la livraison", "Imprimé à la commande au Maroc", "PLA uniquement"],
  },
  "auto-moto": {
    titre: "Votre pièce existe déjà ?",
    intro: "Prenez-la sur étagère. Sinon, nous l'adaptons à votre véhicule ou nous la concevons pour vous.",
    etagere: {
      titre: "J'achète sur étagère",
      texte: "Supports, clips, boîtiers : des pièces déjà conçues, imprimées en ASA ou en PETG.",
      action: "Voir les pièces",
    },
    perso: {
      titre: "Je fais du sur-mesure",
      texte: "Adaptez une pièce du catalogue à votre véhicule, ou envoyez photos et cotes pour une pièce conçue de zéro.",
      action: "Lancer mon projet",
    },
    reassurance: ["Paiement à la livraison", "Imprimé à la commande au Maroc", "Livraison partout au Maroc"],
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

/** Choix du parcours : étagère ou sur-mesure (maquettes Enfants et Moto). */
export default async function PageUnivers({ params }: PageProps<"/[univers]">) {
  const univers = lireUnivers((await params).univers);
  const enfants = univers === "enfants";
  const t = TEXTES[univers];
  const whatsapp = lienWhatsApp(
    `Bonjour ${MARQUE.nom}, j'ai un projet sur-mesure pour l'univers ${LIBELLE_UNIVERS[univers]}.`
  );

  return (
    <>
      <EnTeteUnivers univers={univers} />
      <main className="mx-auto max-w-[1360px] px-4 pt-3 sm:px-10 sm:pt-6">
        <h1 className="mb-3 text-[2.75rem] leading-[0.95] font-extrabold tracking-[-0.04em] sm:text-[4.75rem]">
          {t.titre}
        </h1>
        <p className="mb-7 max-w-[40ch] text-lg leading-[1.45] text-muted-foreground sm:mb-8 sm:text-xl">{t.intro}</p>

        <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
          {/* Sur étagère */}
          <Link
            href={`/${univers}/etagere/`}
            className={cn(
              "group flex min-h-[26rem] flex-col gap-7 rounded-[28px] p-5 sm:rounded-panneau sm:p-10 lg:min-h-[34rem]",
              enfants ? "bordure bg-white" : "border border-trait bg-surface hover:border-trait-fort"
            )}
          >
            <div className="flex flex-1 flex-col justify-center">
              <EtagereApercu produits={produitsPublies(univers)} univers={univers} />
            </div>
            <Texte
              titre={t.etagere.titre}
              texte={t.etagere.texte}
              doux
              action={
                <Action className={enfants ? "bg-encre text-white" : "bg-craie text-nuit"}>
                  {t.etagere.action}
                  <Fleche className={cn("size-5", enfants && "text-soleil")} />
                </Action>
              }
            />
          </Link>

          {/* Sur-mesure : en attendant le parcours du lot 3, la demande part sur WhatsApp. */}
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "group relative flex min-h-[26rem] flex-col gap-7 overflow-hidden rounded-[28px] p-5 sm:rounded-panneau sm:p-10 lg:min-h-[34rem]",
              enfants ? "bordure bg-rose text-encre" : "bg-neon text-nuit"
            )}
          >
            <div className="flex flex-1 items-center justify-center">
              {enfants ? (
                <div className="flex w-full max-w-[30rem] items-center justify-center gap-3 sm:gap-6">
                  <div className="w-[34%] shrink-0 -rotate-6 rounded-xl border-2 border-encre bg-white p-3 sm:p-5">
                    <DessinEnfant />
                  </div>
                  <Fleche className="size-7 shrink-0 sm:size-9" />
                  <Impression couches={24} duree={1500} delai={300} buse="#141414" className="min-w-0 flex-1">
                    <PrenomStrie id="sam" lettres={SAM} largeur={330} />
                  </Impression>
                </div>
              ) : (
                <Impression mode="trace" duree={1300} delai={300} className="w-full max-w-[26rem]">
                  <PieceSurMesure />
                </Impression>
              )}
            </div>
            <Texte
              titre={t.perso.titre}
              texte={t.perso.texte}
              action={
                <>
                  <Action className={enfants ? "bg-encre text-white" : "bg-nuit text-craie"}>
                    {t.perso.action}
                    <Fleche className={cn("size-5", enfants ? "text-rose" : "text-neon")} />
                    <span className="masque"> (ouvre WhatsApp dans un nouvel onglet)</span>
                  </Action>
                  <span className="text-[15px] font-medium">
                    Votre demande s&apos;ouvre dans WhatsApp, avec un message prêt à envoyer.
                  </span>
                </>
              }
            />
          </a>
        </div>

        {!enfants && (
          <p className="mt-6 max-w-[62ch] text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Nous n&apos;imprimons aucune pièce de sécurité : freinage, commandes, ceintures, zones d&apos;airbag,
            fixations de rétroviseurs et plaques.
          </p>
        )}

        <BandeauReassurance elements={t.reassurance} className="mt-8 sm:mt-10">
          <Link
            href="/comment-ca-marche/"
            className={cn("underline", enfants ? "decoration-rose hover:decoration-encre" : "decoration-neon hover:text-neon")}
          >
            Comment ça marche
          </Link>
        </BandeauReassurance>
      </main>
    </>
  );
}

function Texte({ titre, texte, action, doux = false }: { titre: string; texte: string; action: ReactNode; doux?: boolean }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <h2 className="text-[2.25rem] leading-none font-extrabold tracking-[-0.035em] sm:text-[3.25rem]">{titre}</h2>
      <p className={cn("max-w-[32rem] text-[17px] leading-normal sm:text-lg", doux && "text-muted-foreground")}>{texte}</p>
      <div className="mt-2 flex flex-col items-start gap-3">{action}</div>
    </div>
  );
}

function Action({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex min-h-13 items-center gap-2.5 rounded-full px-6 text-[17px] font-semibold sm:min-h-14 sm:px-7",
        "[&>svg]:transition-transform group-hover:[&>svg]:translate-x-1",
        className
      )}
    >
      {children}
    </span>
  );
}
