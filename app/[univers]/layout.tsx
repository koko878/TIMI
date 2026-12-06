import type { Viewport } from "next";
import { notFound } from "next/navigation";
import { universSchema } from "@/lib/schemas/produit";

/** La barre du navigateur mobile prend le fond de l'univers. */
export async function generateViewport({ params }: LayoutProps<"/[univers]">): Promise<Viewport> {
  const res = universSchema.safeParse((await params).univers);
  return { themeColor: res.success && res.data === "auto-moto" ? "#1b2f45" : "#eae3d6" };
}

/**
 * Conteneur d'univers : l'attribut data-univers remappe les variables
 * sémantiques (couleurs, bordures, rayons) définies dans app/globals.css.
 */
export default async function LayoutUnivers({ children, params }: LayoutProps<"/[univers]">) {
  const res = universSchema.safeParse((await params).univers);
  if (!res.success) notFound();
  const univers = res.data;

  return (
    <div data-univers={univers} className="min-h-dvh bg-background pb-16 text-foreground sm:pb-20 has-[>.vitrine]:pb-0">
      {children}
    </div>
  );
}
