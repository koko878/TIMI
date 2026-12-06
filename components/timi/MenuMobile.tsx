"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { RUBRIQUES, type Rubrique } from "./rubriques";

/** Menu des rubriques sous 1080 px : un bouton qui déplie la liste, Échap la referme. */
export function MenuMobile({ courante }: { courante?: Rubrique }) {
  const [ouvert, setOuvert] = useState(false);
  const id = useId();
  const bouton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!ouvert) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOuvert(false);
        bouton.current?.focus();
      }
    };
    document.addEventListener("keydown", surTouche);
    return () => document.removeEventListener("keydown", surTouche);
  }, [ouvert]);

  return (
    <div className="menu-mobile">
      <button
        ref={bouton}
        type="button"
        className="menu-bouton"
        aria-expanded={ouvert}
        aria-controls={id}
        onClick={() => setOuvert((o) => !o)}
      >
        {ouvert ? "Fermer" : "Menu"}
      </button>
      <nav id={id} aria-label="Rubriques" hidden={!ouvert} className="menu-panneau">
        <ul>
          {RUBRIQUES.map((r) => (
            <li key={r.id}>
              <Link href={r.href} aria-current={r.id === courante ? "page" : undefined} onClick={() => setOuvert(false)}>
                {r.libelle}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
