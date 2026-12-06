"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { peutLancerLa3D } from "@/lib/webgl";
import type { Humeur } from "./Scene3D";
import { useMouvementReduit } from "./useMouvementReduit";
import { humeur as humeurDe, type ObjetVitrine } from "./vitrine";

type PropsScene = {
  glb: string | null;
  humeur: Humeur;
  progres: React.RefObject<number>;
  reduit: boolean;
  actif: boolean;
  onPret: (glb: string) => void;
};

/** Durées de la signature (ms). */
export const DUREE_IMPRESSION = 2600;
const DUREE_EFFACE = 420;
const DUREE_RELEVE = 2200;
/** Nombre de couches visibles de la révélation. */
const COUCHES = 56;

/**
 * Pose de présentation (rotation du plateau, en radians) des objets dont la
 * silhouette ne se lit que sous un angle. Fusée : de face, hublot devant, les
 * deux ailerons avant écartés comme des jambes et le troisième caché derrière ;
 * de trois quarts, un aileron se présente de face et la fusée devient une
 * bouteille. Lune : le croissant presque de face (de profil, ce n'est qu'une
 * tranche). Les autres objets gardent le trois-quarts du plateau.
 */
const POSES: Record<string, number> = { "fusee-tirelire": 0, "veilleuse-lune": -0.3 };
/**
 * Plateau de Scene3D : il part de -0,55 rad et tourne de 0,22 rad/s quand
 * `reduit` est faux. La niche s'en sert pour amener le premier objet à sa pose
 * pendant qu'il se relève, puis tient le plateau immobile tant qu'il reste.
 */
const PLATEAU_DEPART = -0.55;
const PLATEAU_VITESSE = 0.22;

const sortie = (p: number) => 1 - Math.pow(1 - p, 2.2);
const couche = (q: number) => (q >= 1 ? 1 : Math.floor(q * COUCHES) / COUCHES);

/**
 * La 3D se lance seule si l'appareil la porte (WebGL matériel, pas
 * d'économie de données : lib/webgl.ts). Sur rendu logiciel, l'image fixe
 * reste affichée. `?3d=1` force la scène (vérification visuelle).
 */
function peut3D(): boolean {
  if (new URLSearchParams(window.location.search).get("3d") === "1") return true;
  return peutLancerLa3D();
}

/**
 * La niche : un champ d'émail pleine hauteur, l'alfiz strié, l'arche en plein
 * cintre et son seuil d'émail blanc, l'objet et son cartel.
 *
 * 1. L'image fixe (WebP de l'Atelier) s'affiche d'abord : c'est le LCP. Au
 *    chargement, elle s'imprime couche par couche en CSS (aucun script requis).
 * 2. Après le chargement, au repos du navigateur ou à la première interaction,
 *    et seulement si WebGL est disponible sans économie de données, la scène
 *    react-three-fiber (Scene3D) est importée en différé. Le vrai modèle prend
 *    alors la place de l'image, couche par couche, une seule fois.
 * 3. Quand `objet` change, l'objet s'efface, une bulle d'émail révèle la
 *    nouvelle couleur du champ, puis le nouvel objet s'imprime.
 *
 * Avec prefers-reduced-motion, tout est montré fini et rien ne tourne seul.
 */
export function Niche3D({
  objet,
  objets,
  origineBulle = "50% 62%",
  enTete,
  pied,
  priorite = true,
  className,
}: {
  objet: ObjetVitrine;
  /** Objets que la niche peut montrer (préchargés au repos). */
  objets: readonly ObjetVitrine[];
  /** Point de départ de la bulle d'émail, en coordonnées CSS du champ. */
  origineBulle?: string;
  /** Contenu du cartel, avant le nom (rare). */
  enTete?: ReactNode;
  /** Contenu du cartel, après la barre d'impression (navigation à lignes). */
  pied?: ReactNode;
  priorite?: boolean;
  className?: string;
}) {
  const [affiche, setAffiche] = useState(objet);
  const [fond, setFond] = useState<Humeur>(humeurDe(objet.univers));
  const [bulle, setBulle] = useState<{ humeur: Humeur; n: number } | null>(null);
  const [initial, setInitial] = useState(true);
  const [Scene, setScene] = useState<ComponentType<PropsScene> | null>(null);
  const [pret, setPret] = useState<Record<string, true>>({});
  const [visible, setVisible] = useState(true);
  const reduit = useMouvementReduit();
  const [phase, setPhase] = useState<"imprime" | "efface" | "repos">("imprime");
  const [releveEnCours, setReleveEnCours] = useState(false);
  const [attente, setAttente] = useState(false);
  /**
   * Plateau : « attend » (immobile jusqu'au relevé du premier objet posé),
   * « tourne » (vers la pose), « tenu » (à la pose), « libre » (rotation lente).
   */
  const [plateau, setPlateau] = useState<"attend" | "tourne" | "tenu" | "libre">(() =>
    objet.slug in POSES ? "attend" : "libre",
  );
  const plateauRef = useRef(plateau);
  const minuteurPlateau = useRef<number | undefined>(undefined);
  const phaseRef = useRef(phase);
  const afficheRef = useRef(affiche);
  const initialRef = useRef(initial);
  useEffect(() => {
    phaseRef.current = phase;
    afficheRef.current = affiche;
    initialRef.current = initial;
    plateauRef.current = plateau;
  });
  useEffect(() => () => window.clearTimeout(minuteurPlateau.current), []);

  const champ = useRef<HTMLDivElement>(null);
  /** Hauteur imprimée (0 à 1), lue par la scène 3D à chaque image. */
  const progres = useRef(1);
  const anim = useRef<number | null>(null);
  const releve = useRef<Record<string, true>>({});

  const humeur = humeurDe(affiche.univers);
  const mode3D = Boolean(Scene && affiche.glb && pret[affiche.glb] && !attente);


  /**
   * q : hauteur imprimée de l'image ; r : part de l'image déjà relevée par le
   * modèle 3D (depuis le bas) ; m : hauteur imprimée du modèle 3D.
   */
  const poser = useCallback((q: number, r = 0, m = q) => {
    progres.current = m;
    const el = champ.current;
    if (!el) return;
    el.style.setProperty("--q", String(couche(q)));
    el.style.setProperty("--r", String(couche(r)));
    el.style.setProperty("--m", String(couche(m)));
  }, []);

  const jouer = useCallback((duree: number, pas: (p: number) => void, fin: () => void) => {
    if (anim.current) cancelAnimationFrame(anim.current);
    const t0 = performance.now();
    const tic = (t: number) => {
      const p = Math.min(1, (t - t0) / duree);
      pas(p);
      if (p < 1) anim.current = requestAnimationFrame(tic);
      else {
        anim.current = null;
        fin();
      }
    };
    anim.current = requestAnimationFrame(tic);
  }, []);

  // Fin de l'impression initiale (CSS) : la niche passe au repos.
  useEffect(() => {
    const t = window.setTimeout(() => setPhase((p) => (p === "imprime" ? "repos" : p)), DUREE_IMPRESSION);
    return () => window.clearTimeout(t);
  }, []);

  // Changement d'objet : effacer, bulle d'émail, réimprimer.
  useEffect(() => {
    if (objet.slug === affiche.slug) return;
    const changer = () => {
    setInitial(false);
    // Un autre objet : le plateau reprend sa rotation lente.
    window.clearTimeout(minuteurPlateau.current);
    setPlateau("libre");
    setAttente(false);
    setReleveEnCours(false);
    const suivant = objet;
    const changerEmail = () => {
      const h = humeurDe(suivant.univers);
      if (h !== fond) setBulle((b) => ({ humeur: h, n: (b?.n ?? 0) + 1 }));
    };
    if (reduit) {
      poser(1);
      setAffiche(suivant);
      setFond(humeurDe(suivant.univers));
      setPhase("repos");
      return;
    }
    const depart = progres.current;
    setPhase("efface");
    jouer(
      DUREE_EFFACE * Math.max(0.3, depart),
      (p) => poser(depart * (1 - p * p)),
      () => {
        setAffiche(suivant);
        changerEmail();
        setPhase("imprime");
        jouer(
          DUREE_IMPRESSION,
          (p) => poser(sortie(p)),
          () => setPhase("repos"),
        );
      },
    );
    };
    // Les changements d'état partent de l'image suivante, hors du rendu de l'effet.
    const depart0 = requestAnimationFrame(changer);
    return () => cancelAnimationFrame(depart0);
    // `fond` est lu au moment du changement, pas suivi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [objet, affiche.slug, reduit, jouer, poser]);

  // Chargement différé de la scène 3D.
  useEffect(() => {
    if (!objets.some((o) => o.glb) || !peut3D()) return;
    let annule = false;
    let charge = false;
    const charger = () => {
      if (charge) return;
      charge = true;
      import("./Scene3D").then((m) => {
        if (!annule) setScene(() => m.default as ComponentType<PropsScene>);
      });
    };
    let idle: number | undefined;
    const auRepos = () => {
      const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
      idle = w.requestIdleCallback ? w.requestIdleCallback(charger, { timeout: 3000 }) : window.setTimeout(charger, 1500);
    };
    if (document.readyState === "complete") auRepos();
    else window.addEventListener("load", auRepos, { once: true });
    const el = champ.current;
    el?.addEventListener("pointerenter", charger, { once: true });
    el?.addEventListener("focusin", charger, { once: true });
    return () => {
      annule = true;
      window.removeEventListener("load", auRepos);
      el?.removeEventListener("pointerenter", charger);
      el?.removeEventListener("focusin", charger);
      if (idle !== undefined) {
        const w = window as Window & { cancelIdleCallback?: (id: number) => void };
        if (w.cancelIdleCallback) w.cancelIdleCallback(idle);
        else window.clearTimeout(idle);
      }
    };
  }, [objets]);

  // Préchargement des images des autres objets, au repos.
  useEffect(() => {
    const t = window.setTimeout(() => {
      for (const o of objets) {
        const img = new Image();
        if (o.imageSrcSet) img.srcset = o.imageSrcSet;
        img.src = o.image;
      }
    }, 2500);
    return () => window.clearTimeout(t);
  }, [objets]);

  // La scène ne se redessine que lorsque la niche est à l'écran.
  useEffect(() => {
    const el = champ.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Le modèle 3D est prêt : il prend la place de l'image, couche par couche, une fois.
  const lancerReleve = useCallback(() => {
    setAttente(false);
    setInitial(false);
    setReleveEnCours(true);
    // Premier objet posé : le plateau tourne pendant le relevé jusqu'à sa pose, puis se tient.
    const pose = POSES[afficheRef.current.slug];
    if (plateauRef.current === "attend" && pose !== undefined) {
      setPlateau("tourne");
      const ms = (Math.max(0, pose - PLATEAU_DEPART) / PLATEAU_VITESSE) * 1000;
      minuteurPlateau.current = window.setTimeout(() => setPlateau((p) => (p === "tourne" ? "tenu" : p)), ms);
    }
    jouer(
      DUREE_RELEVE,
      (p) => poser(1, sortie(p), sortie(p)),
      () => {
        poser(1, 1, 1);
        setReleveEnCours(false);
      },
    );
  }, [jouer, poser]);

  const surPret = useCallback(
    (glb: string) => {
      setPret((p) => (p[glb] ? p : { ...p, [glb]: true }));
      if (releve.current[glb]) return;
      releve.current[glb] = true;
      if (reduit || glb !== afficheRef.current.glb) return;
      if (phaseRef.current === "repos") lancerReleve();
      // Impression initiale en cours : le relevé attend qu'elle finisse.
      else if (initialRef.current) {
        progres.current = 0; // le modèle reste caché sous la coupe
        setAttente(true);
      }
    },
    [lancerReleve, reduit],
  );

  // Fin de l'impression initiale : relevé différé si le modèle est arrivé pendant.
  useEffect(() => {
    if (phase === "repos" && attente) {
      const id = requestAnimationFrame(lancerReleve);
      return () => cancelAnimationFrame(id);
    }
  }, [phase, attente, lancerReleve]);

  const phaseVue = reduit ? "repos" : phase;
  const etat =
    phaseVue === "repos"
      ? affiche.rendu || mode3D
        ? "Aperçu 3D, rendu final à venir"
        : "Silhouette provisoire, rendu à venir"
      : phaseVue === "efface"
        ? "Changement d'objet"
        : "Impression couche par couche";

  return (
    <div
      ref={champ}
      className={cn("niche-champ glacure", className)}
      data-humeur={fond}
      style={{ "--origine-bulle": origineBulle, "--q": 1, "--r": 0, "--m": 1 } as CSSProperties}
    >
      {bulle && (
        <span
          key={bulle.n}
          aria-hidden="true"
          className="champ-bulle"
          data-humeur={bulle.humeur}
          onAnimationEnd={() => {
            setFond(bulle.humeur);
            setBulle(null);
          }}
        />
      )}
      <div className="alfiz" data-humeur={humeur}>
        <div className="arche">
          <div className="arche-fond" aria-hidden="true" />
          <div
            className="niche-scene"
            data-initial={initial || undefined}
            data-3d={mode3D || undefined}
            data-releve={releveEnCours || undefined}
            role="img"
            aria-label={`${affiche.nom}, ${affiche.prix}. Aperçu 3D, glissez pour le faire tourner.`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- export statique, image déjà dimensionnée par l'Atelier */}
            <img
              key={affiche.slug}
              src={affiche.image}
              srcSet={affiche.imageSrcSet ?? undefined}
              sizes="(max-width: 1080px) 70vw, 460px"
              alt=""
              className="niche-image"
              fetchPriority={priorite && initial ? "high" : "auto"}
              decoding="async"
              draggable={false}
            />
            {Scene && (
              <Scene
                glb={affiche.glb}
                humeur={humeur}
                progres={progres}
                reduit={reduit || plateau === "attend" || plateau === "tenu"}
                actif={visible}
                onPret={surPret}
              />
            )}
            <span className="niche-buse" aria-hidden="true" />
          </div>
          <div className="seuil" aria-hidden="true" />
        </div>
      </div>
      <div className="cartel">
        {enTete}
        <p className="cartel-ligne">
          <span className="cartel-nom" key={affiche.slug}>
            <span className="masque">{affiche.nom}</span>
            {[...affiche.nom].map((c, i) => (
              <span key={i} aria-hidden="true" style={{ "--i": i } as CSSProperties}>
                {c === " " ? " " : c}
              </span>
            ))}
          </span>
          <span className="cartel-prix" key={`${affiche.slug}-prix`}>
            {affiche.prix}
          </span>
        </p>
        <p className="cartel-details" key={`${affiche.slug}-details`}>
          <span>{affiche.matiere}</span>
          <span className="cartel-pastilles">
            <span className="masque">Couleurs : {affiche.couleurs.map((c) => c.nom).join(", ")}</span>
            {affiche.couleurs.map((c) => (
              <span key={c.hex} aria-hidden="true" style={{ backgroundColor: c.hex }} />
            ))}
          </span>
          <span className="cartel-etat">
            <span>{etat}</span>
            <span className="barre" aria-hidden="true" data-initial={initial || undefined} />
          </span>
        </p>
        {pied}
      </div>
    </div>
  );
}
