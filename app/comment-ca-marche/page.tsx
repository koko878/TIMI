import type { Metadata } from "next";
import { BasculeUnivers } from "@/components/ui/bascule-univers";
import { EnTete } from "@/components/timi/EnTete";
import { PiedDePage } from "@/components/timi/PiedDePage";
import { Atelier } from "./Atelier";

export const metadata: Metadata = {
  title: "Comment ça marche",
  description:
    "L'atelier TIMI en cinq postes : commande, design 3D, validation, impression et livraison. Sur étagère ou sur-mesure, paiement à la livraison.",
};

/** L'atelier en cinq postes (maquette design/maquettes/CommentCaMarche.dc.html). */
export default function CommentCaMarche() {
  return (
    <div className="vitrine enduit">
      <EnTete courante="comment" />
      <main className="ccm">
        <h1 className="ccm-titre">
          De votre idée à <span className="strie">votre porte.</span>
        </h1>
        <p className="ccm-chapo">
          Notre atelier en cinq postes. Choisissez votre parcours, puis un poste pour voir qui fait quoi.
        </p>

        <Atelier />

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
      </main>
      <PiedDePage />
    </div>
  );
}
