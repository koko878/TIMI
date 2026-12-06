import type { Metadata } from "next";
import { Recu } from "@/components/timi/boutique/Recu";

export const metadata: Metadata = {
  title: "Demande envoyée",
  robots: { index: false },
};

export default function Page() {
  return <Recu />;
}
