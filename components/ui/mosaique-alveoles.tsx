"use client";

/*
 * Adapté de Ultra Quality Showcase Grid (21st.dev) : la mosaïque avec une
 * grande pièce sur 2 × 2, l'apparition en cascade avec une légère bascule en
 * 3D (rotateX) et le léger agrandissement au survol.
 * Adaptation TIMI : la mosaïque est faite d'alvéoles en étoile à huit
 * branches (khatam). Une grande alvéole porte l'objet phare, les petites les
 * autres objets du catalogue, avec leurs vrais noms et prix. Au défilement,
 * les alvéoles se remplissent en strates, une à une, puis la photo de l'objet
 * se révèle couche par couche.
 * Sans JavaScript ou avec prefers-reduced-motion, tout est montré fini.
 */

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import type { ObjetVitrine } from "@/components/timi/vitrine";
import { cn } from "@/lib/utils";

export function MosaiqueAlveoles({
  phare,
  objets,
  className,
}: {
  phare: ObjetVitrine;
  objets: readonly ObjetVitrine[];
  className?: string;
}) {
  const liste = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = liste.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Déjà à l'écran au chargement : rien à orchestrer.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    el.dataset.etat = "attente";
    const io = new IntersectionObserver(
      (entrees) => {
        if (entrees.some((e) => e.isIntersecting)) {
          el.dataset.etat = "rempli";
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <ul ref={liste} className={cn("mosaique", className)}>
      {[phare, ...objets].map((o, i) => (
        <li
          key={o.slug}
          className="alveole"
          data-phare={i === 0 || undefined}
          data-humeur={o.univers === "auto-moto" ? "nuit" : "zellige"}
          style={{ "--i": i } as CSSProperties}
        >
          <Link href={o.href} className="alveole-lien">
            {/* --echelle : taille relative de l'objet (la grande alvéole phare l'ignore) */}
            <span className="etoile" aria-hidden="true" style={{ "--echelle": o.echelle } as CSSProperties}>
              <span className="etoile-strates" />
              {/* eslint-disable-next-line @next/next/no-img-element -- export statique */}
              <img
                src={o.image}
                srcSet={o.imageSrcSet}
                sizes={i === 0 ? "(max-width: 1080px) 90vw, 560px" : "(max-width: 1080px) 45vw, 280px"}
                alt=""
                width={800}
                height={800}
                loading="lazy"
                decoding="async"
                className="etoile-objet"
              />
            </span>
            <span className="alveole-texte">
              <span className="alveole-nom">{o.nom}</span>
              <span className="alveole-meta">
                <span>{o.libelleUnivers}</span>
                {o.agrandi && <span className="alveole-agrandi">Agrandi</span>}
                <b>{o.prix}</b>
              </span>
              {i === 0 && o.personnalisable && <span className="alveole-note">Personnalisable</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
