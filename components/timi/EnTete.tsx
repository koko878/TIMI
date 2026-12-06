import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Univers } from "@/lib/schemas/produit";
import { Logo } from "./Logo";
import { MenuMobile } from "./MenuMobile";
import { RUBRIQUES, type Rubrique } from "./rubriques";
import { BoutonPanier } from "./panier/BoutonPanier";

/**
 * En-tête de la vitrine : logo, rubriques, panier. Sous 1080 px, les
 * rubriques passent dans un menu déroulant.
 */
export function EnTete({ univers, courante, className }: { univers?: Univers; courante?: Rubrique; className?: string }) {
  return (
    <header className={cn("entete", className)}>
      <Logo univers={univers} signature />
      <nav aria-label="Navigation principale" className="entete-nav">
        <ul>
          {RUBRIQUES.map((r) => (
            <li key={r.id}>
              <Link href={r.href} aria-current={r.id === courante ? "page" : undefined}>
                {r.libelle}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="entete-outils">
        <MenuMobile courante={courante} />
        <BoutonPanier univers={univers} />
      </div>
    </header>
  );
}
