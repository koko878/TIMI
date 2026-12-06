import type { Metadata, Viewport } from "next";
// Polices auto-hébergées (aucun appel réseau au build ni chez le client) :
// Familjen Grotesk pour les titres, Hanken Grotesk pour le texte.
import "@fontsource-variable/familjen-grotesk/wght.css";
import "@fontsource-variable/hanken-grotesk/wght.css";
// Space Mono : prix et cotes des écrans de la boutique (second passage à venir).
import "@fontsource/space-mono/latin-400.css";
import "@fontsource/space-mono/latin-700.css";
// Styles de lettres du configurateur : les fichiers ne sont téléchargés
// que lorsqu'un texte les utilise.
import "@fontsource-variable/baloo-2/index.css";
import "@fontsource/pacifico/latin-400.css";
import "./globals.css";
import "@/components/timi/vitrine.css";
import { MotifsCouches } from "@/components/timi/boutique/MotifsCouches";
import { FournisseurSilhouettes } from "@/components/timi/boutique/Silhouettes";
import { lireSilhouettes } from "@/components/timi/boutique/vue.server";
import { FournisseurPanier } from "@/components/timi/panier/FournisseurPanier";
import { lireSettings } from "@/lib/catalogue";
import { MARQUE } from "@/lib/marque";

export const metadata: Metadata = {
  title: {
    default: `${MARQUE.nom} · ${MARQUE.signature}, objets imprimés en 3D au Maroc`,
    template: `%s · ${MARQUE.nom}`,
  },
  description:
    "Jouets, déco de chambre et accessoires auto et moto imprimés en 3D au Maroc, sur étagère ou sur-mesure. Paiement à la livraison.",
  applicationName: MARQUE.nom,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#eae3d6",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr">
      <body className="min-h-dvh">
        <MotifsCouches />
        <FournisseurSilhouettes valeur={lireSilhouettes()}>
          {/* Panier global (localStorage) et son tiroir, accessibles depuis toutes les pages. */}
          <FournisseurPanier livraison_dh={lireSettings().livraison.facturee_client_dh}>{children}</FournisseurPanier>
        </FournisseurSilhouettes>
      </body>
    </html>
  );
}
