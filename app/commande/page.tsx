import type { Metadata } from "next";
import { PageCommande } from "@/components/timi/boutique/PageCommande";

export const metadata: Metadata = {
  title: "Votre demande de commande",
  description: "Vérifiez vos objets et laissez vos coordonnées : TIMI vous rappelle pour confirmer. Paiement à la livraison.",
  robots: { index: false },
};

export default function Page() {
  return <PageCommande />;
}
