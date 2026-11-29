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
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
