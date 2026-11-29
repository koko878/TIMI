import { cn } from "@/lib/utils";

/**
 * Pastille d'une couleur de filament. Purement indicative au lot 0
 * (le choix de couleur interactif arrive avec la fiche du lot 1).
 * La bordure garantit le contraste avec le fond, même pour le noir ou le blanc.
 *
 * - avecNom : le nom est affiché à côté, la pastille est décorative ;
 * - decorative : rien n'est annoncé (le parent porte l'information) ;
 * - sinon : la pastille est une image nommée.
 */
export function PastilleCouleur({
  hex,
  nom,
  taille = "md",
  avecNom = false,
  decorative = false,
  className,
}: {
  hex: string;
  nom: string;
  taille?: "sm" | "md";
  avecNom?: boolean;
  decorative?: boolean;
  className?: string;
}) {
  const muette = avecNom || decorative;
  const pastille = (
    <span
      aria-hidden={muette ? true : undefined}
      role={muette ? undefined : "img"}
      aria-label={muette ? undefined : nom}
      title={nom}
      className={cn(
        "inline-block shrink-0 rounded-full border-2 border-foreground",
        taille === "sm" ? "size-5" : "size-9",
        !avecNom && className
      )}
      style={{ backgroundColor: hex }}
    />
  );
  if (!avecNom) return pastille;
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      {pastille}
      <span className="text-[15px] font-semibold">{nom}</span>
    </span>
  );
}
