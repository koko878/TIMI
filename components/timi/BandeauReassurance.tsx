import { cn } from "@/lib/utils";

/** Bandeau de réassurance (bas des maquettes Main et Étagère). */
export function BandeauReassurance({
  elements,
  encadre = false,
  className,
}: {
  elements: readonly string[];
  encadre?: boolean;
  className?: string;
}) {
  return (
    <ul
      aria-label="Nos engagements"
      className={cn(
        "flex flex-wrap justify-center gap-x-9 gap-y-2.5 text-[15px] font-semibold sm:text-base",
        encadre && "bordure rounded-lg bg-card p-[22px]",
        className
      )}
    >
      {elements.map((e) => (
        <li key={e}>{e}</li>
      ))}
    </ul>
  );
}
