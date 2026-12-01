import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Bandeau de réassurance (bas des maquettes Main et Étagère) : des faits,
 * séparés par une fine couche d'impression plutôt que par des icônes.
 * `children` ajoute un dernier élément (un lien, par exemple).
 */
export function BandeauReassurance({
  elements,
  encadre = false,
  className,
  children,
}: {
  elements: readonly string[];
  encadre?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <ul
      aria-label="Nos engagements"
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5 text-[15px] font-semibold sm:gap-x-6 sm:text-base",
        encadre && "bordure rounded-lg bg-card p-[22px]",
        className
      )}
    >
      {elements.map((e, i) => (
        <li key={e} className="flex items-center gap-4 sm:gap-6">
          {i > 0 && <span aria-hidden="true" className="h-[3px] w-4 rounded-full bg-current opacity-35" />}
          {e}
        </li>
      ))}
      {children && (
        <li className="flex items-center gap-4 sm:gap-6">
          {elements.length > 0 && <span aria-hidden="true" className="h-[3px] w-4 rounded-full bg-current opacity-35" />}
          {children}
        </li>
      )}
    </ul>
  );
}
