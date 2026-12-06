"use client";

/*
 * Adapté de Animated Blobs (21st.dev) : des formes organiques superposées,
 * en rotation lente et fondues, derrière un mot géant.
 * Adaptation TIMI : trois émaux en fusion (vert zellige, cobalt, safran) sur
 * le mur de chaux, en aplats pleins qui possèdent chacun leur région (un joint
 * de chaux les sépare, comme des pièces de zellige ; aucun fondu délavé),
 * derrière le mot « Idée ». Usage unique, discret : l'animation ne tourne
 * que lorsque la section est à l'écran, et pas du tout avec
 * prefers-reduced-motion. Purement décoratif (aria-hidden).
 */

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export function EmauxFusion({ mot = "Idée", className }: { mot?: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => {
      el.dataset.joue = e.isIntersecting ? "oui" : "non";
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} aria-hidden="true" className={cn("emaux-fusion", className)} data-joue="non">
      <span className="email-goutte" data-email="zellige" />
      <span className="email-goutte" data-email="cobalt" />
      <span className="email-goutte" data-email="safran" />
      <span className="emaux-mot">{mot}</span>
    </div>
  );
}
