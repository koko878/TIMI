import type { Metadata } from "next";
import { BasculeUnivers } from "@/components/ui/bascule-univers";
import { EnTete } from "@/components/timi/EnTete";
import { Niche3D } from "@/components/timi/Niche3D";
import { PiedDePage } from "@/components/timi/PiedDePage";
import { objetsVitrine } from "@/components/timi/vitrine.server";
import { Atelier } from "./Atelier";

export const metadata: Metadata = {
  title: "Comment ça marche",
  description:
    "L'atelier TIMI en cinq postes : commande, design 3D, validation, impression et livraison. Sur étagère ou sur-mesure, paiement à la livraison.",
};

/** Objet de la niche : il s'imprime couche par couche à l'arrivée sur la page. */
const NICHE = "veilleuse-lune";

/**
 * L'atelier en cinq postes (maquette design/maquettes/CommentCaMarche.dc.html),
 * dans le monde « mâalem numérique » : le titre sur le mur, la niche où un vrai
 * objet s'imprime, puis la frise des postes sur l'émail cobalt.
 */
export default function CommentCaMarche() {
  const objets = objetsVitrine([NICHE]);
  const [objet] = objets;

  return (
    <div className="vitrine enduit">
      <EnTete courante="comment" />
      <main className="ccm">
        <Atelier
          titre={
            <h1 id="ccm-titre" className="ccm-titre">
              De votre idée à <span className="strie">votre porte.</span>
            </h1>
          }
          chapo="Notre atelier en cinq postes. Choisissez votre parcours, puis un poste pour voir qui fait quoi."
          niche={objet && <Niche3D className="ccm-champ" objet={objet} objets={objets} />}
        />

        <div className="ccm-univers">
          <h2 className="ccm-univers-titre">Entrer dans un univers</h2>
          <BasculeUnivers
            className="ccm-portes"
            actif={null}
            portes={[
              {
                id: "enfants",
                href: "/enfants/",
                nom: "Enfants",
                description: "Jouets, veilleuses, déco de chambre, et les dessins de vos enfants en vrai.",
                humeur: "zellige",
              },
              {
                id: "auto-moto",
                href: "/auto-moto/",
                nom: "Auto & Moto",
                description: "Accessoires et pièces introuvables, faits d'après vos photos et vos cotes.",
                humeur: "nuit",
              },
            ]}
          />
        </div>
      </main>
      <PiedDePage />
    </div>
  );
}
