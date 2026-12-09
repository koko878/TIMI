import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import type { Porte } from "@/components/ui/bascule-univers";
import { BandeauReassurance } from "@/components/timi/BandeauReassurance";
import { EnTete } from "@/components/timi/EnTete";
import { HerosUnivers } from "@/components/timi/HerosUnivers";
import { PiedDePage } from "@/components/timi/PiedDePage";
import { objetsVitrine } from "@/components/timi/vitrine.server";
import { produitsPublies } from "@/lib/catalogue";
import { lienWhatsApp } from "@/lib/commande";
import { formatPrix, LIBELLE_UNIVERS } from "@/lib/format";
import { MARQUE } from "@/lib/marque";
import { UNIVERS, universSchema, type Univers } from "@/lib/schemas/produit";

export const dynamicParams = false;

export function generateStaticParams() {
  return UNIVERS.map((univers) => ({ univers }));
}

/** Textes des maquettes Enfants et Moto, reformulés au vouvoiement. */
const TEXTES: Record<
  Univers,
  {
    titre: ReactNode;
    intro: string;
    etagere: { titre: string; texte: string; action: string };
    perso: { titre: string; texte: string; action: string };
    socle: string;
    reassurance: string[];
  }
> = {
  enfants: {
    titre: (
      <>
        Un objet fait pour votre <span className="strie">enfant.</span>
      </>
    ),
    intro:
      "Choisissez un objet prêt à imprimer, ou créez avec nous quelque chose qui n'existe que pour lui : un prénom, un dessin, une idée.",
    etagere: {
      titre: "Sur l'étagère",
      texte: "Jouets, rangements, veilleuses : un prix fixe, la couleur de votre choix.",
      action: "Voir l'étagère",
    },
    perso: {
      titre: "Sur-mesure",
      texte: "Un prénom sur un objet du catalogue, ou un dessin de votre enfant créé de zéro.",
      action: "Décrire mon idée",
    },
    socle: "Objets pour les enfants de 3 ans et plus, imprimés en PLA.",
    reassurance: ["Paiement à la livraison", "Imprimé à la commande au Maroc", "PLA uniquement"],
  },
  "auto-moto": {
    titre: (
      <>
        La pièce qui manque à votre <span className="strie">véhicule.</span>
      </>
    ),
    intro:
      "Prenez-la sur l'étagère. Sinon, nous l'adaptons à votre véhicule, ou nous la concevons d'après vos photos et vos cotes.",
    etagere: {
      titre: "Sur l'étagère",
      texte: "Supports, clips, boîtiers : des pièces déjà conçues, en ASA ou en PETG.",
      action: "Voir les pièces",
    },
    perso: {
      titre: "Sur-mesure",
      texte: "Une pièce du catalogue adaptée à votre véhicule, ou conçue de zéro.",
      action: "Lancer mon projet",
    },
    socle:
      "Nous n'imprimons aucune pièce de sécurité : freinage, commandes, ceintures, zones d'airbag, fixations de rétroviseurs et plaques.",
    reassurance: ["Paiement à la livraison", "Imprimé à la commande au Maroc", "Livraison au Maroc, modalités confirmées par téléphone"],
  },
};

/** Objets de la niche de chaque univers, dans l'ordre du défilement. */
const NICHE: Record<Univers, string[]> = {
  enfants: ["fusee-tirelire", "veilleuse-lune", "dragon-articule"],
  "auto-moto": ["support-telephone-guidon", "boitier-electronique-etanche", "clips-carenage-x10"],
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

/** Choix du parcours : étagère ou sur-mesure, dans la niche de l'univers. */
export default async function PageUnivers({ params }: PageProps<"/[univers]">) {
  const univers = lireUnivers((await params).univers);
  const enfants = univers === "enfants";
  const t = TEXTES[univers];
  const produits = produitsPublies(univers);
  const prixMin = Math.min(...produits.map((p) => p.prix_dh));
  const objets = objetsVitrine(NICHE[univers]);
  const whatsapp = lienWhatsApp(
    `Bonjour ${MARQUE.nom}, j'ai un projet sur-mesure pour l'univers ${LIBELLE_UNIVERS[univers]}.`
  );

  const portes: Porte[] = [
    {
      id: "etagere",
      href: `/${univers}/etagere/`,
      nom: t.etagere.titre,
      description: `${t.etagere.texte} ${produits.length} objet${produits.length > 1 ? "s" : ""}, dès ${formatPrix(prixMin)}.`,
      humeur: enfants ? "cobalt" : "nuit",
      action: t.etagere.action,
    },
    {
      id: "sur-mesure",
      href: whatsapp,
      nom: t.perso.titre,
      description: t.perso.texte,
      humeur: enfants ? "zellige" : "acier",
      action: t.perso.action,
      externe: true,
    },
  ];

  return (
    <div className={enfants ? "vitrine enduit" : "vitrine enduit mur-ardoise"}>
      <EnTete univers={univers} courante={univers} />
      <main>
        <HerosUnivers titre={t.titre} intro={t.intro} objets={objets} portes={portes} socle={t.socle} />
        <BandeauReassurance elements={t.reassurance} className="univers-reassurance" />
      </main>
      <PiedDePage />
    </div>
  );
}
