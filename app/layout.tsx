import type { Metadata, Viewport } from "next";
// Polices auto-hébergées (aucun appel réseau au build ni chez le client).
import "@fontsource-variable/bricolage-grotesque/opsz.css";
import "@fontsource/space-mono/latin-400.css";
import "@fontsource/space-mono/latin-700.css";
// Styles de lettres du configurateur : les fichiers ne sont téléchargés
// que lorsqu'un texte les utilise.
import "@fontsource-variable/baloo-2/index.css";
import "@fontsource/pacifico/latin-400.css";
import "./globals.css";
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
  themeColor: "#faf7f0",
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
