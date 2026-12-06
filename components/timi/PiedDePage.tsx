import Link from "next/link";
import { cn } from "@/lib/utils";
import { MARQUE } from "@/lib/marque";
import { RUBRIQUES } from "./rubriques";

/** Pied de page de la vitrine : sur le mur, sous un filet de plâtre strié. */
export function PiedDePage({ className }: { className?: string }) {
  return (
    <footer className={cn("pied", className)}>
      <p className="pied-marque">
        <span className="font-titre font-bold">{MARQUE.nom}</span> · {MARQUE.signature}
      </p>
      <nav aria-label="Pied de page">
        <ul>
          {RUBRIQUES.map((r) => (
            <li key={r.id}>
              <Link href={r.href}>{r.libelle}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <p>Objets imprimés en 3D à la commande au Maroc. Paiement à la livraison.</p>
    </footer>
  );
}
