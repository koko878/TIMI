import { cn } from "@/lib/utils";

/** Flèche des boutons des maquettes (droite ou gauche). */
export function Fleche({ sens = "droite", className }: { sens?: "droite" | "gauche"; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      className={cn("size-[18px] shrink-0", className)}
    >
      <path d={sens === "droite" ? "M5 12h14M13 6l6 6-6 6" : "M19 12H5M11 6l-6 6 6 6"} />
    </svg>
  );
}
