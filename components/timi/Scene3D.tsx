"use client";

import { useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
  ACESFilmicToneMapping,
  Box3,
  Color,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Vector3,
  type DirectionalLight,
  type Scene,
  type WebGLRenderer,
  type Material,
  type ShadowMaterial,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { asset } from "@/lib/chemins";
import { appliquerCouches, definirCoupe, pasPourEcran, SANS_COUPE } from "@/lib/couches3d";

/** Décodeur Draco auto-hébergé (public/draco/) : aucun appel à un CDN tiers. */
const DECODEUR_DRACO = asset("/draco/");

export type Humeur = "zellige" | "nuit";

/**
 * Cadrage de la scène :
 * - « vitrine » (Niche3D) : l'objet remplit la niche à hauteur fixe, caméra presque frontale ;
 * - « fiche » (NicheFiche) : cadré sur le volume balayé par l'objet qui tourne (le cylindre
 *   qui contient sa sphère englobante au tour), caméra de trois-quarts plongeante, l'objet
 *   posé sur le sol de la niche, juste au-dessus du seuil.
 */
export type Cadrage = "vitrine" | "fiche";

/** Encombrement de l'objet posé, en unités monde : rayon balayé au tour et hauteur. */
type Gabarit = { r: number; h: number };

/**
 * Réglages de la caméra, stables d'un rendu à l'autre : un nouvel objet à chaque
 * rendu ferait réappliquer sa position par r3f et défaire le cadrage.
 */
/** Trois-quarts du plateau : la rotation de départ d'un objet sans pose. */
const POSE_DEFAUT = -0.55;

const CAMERA = { fov: 24, position: [0, 1.6, 6] as [number, number, number], near: 0.1, far: 100 };

/** Hauteur cible de l'objet dans la scène (unités) : il remplit la niche. */
const HAUTEUR = 1.72;
const LARGEUR = 1.7;

/**
 * Scène 3D de la niche (chargée en différé par Niche3D, jamais dans le bundle
 * initial). Lumière de fenêtre chaude sur l'émail zellige ; lumière de studio
 * froide et contre-jour sur l'émail bleu nuit, pour détacher les objets sombres.
 *
 * `progres` (0 à 1) est la hauteur imprimée, pilotée par la niche : la scène
 * la lit à chaque image et coupe l'objet à cette hauteur.
 *
 * `couleur` (fiche produit) : la couleur de filament choisie. Seules les
 * mailles imprimées la prennent ; les creux (fentes, gravures) sont assombris ;
 * les composants (inserts, vis) gardent leur matière.
 */
export default function Scene3D({
  glb,
  humeur,
  progres,
  reduit,
  actif,
  onPret,
  couleur,
  cadrage = "vitrine",
  pose,
  elevation,
}: {
  glb: string | null;
  humeur: Humeur;
  progres: RefObject<number>;
  reduit: boolean;
  /** false quand la niche est hors de l'écran : la scène ne se redessine plus. */
  actif: boolean;
  onPret: (glb: string) => void;
  /** Couleur de filament (hex) appliquée aux mailles imprimées. */
  couleur?: string;
  cadrage?: Cadrage;
  /**
   * Rotation Y initiale de l'objet (radians), remise à chaque changement de `glb` ;
   * par défaut le trois-quarts du plateau. Avec `reduit`, l'objet reste dans cette pose.
   */
  pose?: number;
  /** Élévation de la caméra (radians) ; par défaut, celle du cadrage. */
  elevation?: number;
}) {
  const [gabarit, setGabarit] = useState<Gabarit | null>(null);
  const surGabarit = useCallback((g: Gabarit) => setGabarit(g), []);
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      frameloop={actif ? "always" : "never"}
      camera={CAMERA}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      onCreated={(etat) => {
        etat.gl.toneMapping = ACESFilmicToneMapping;
        etat.gl.toneMappingExposure = humeur === "nuit" ? 1.14 : 1.05;
        installerEnvironnement(etat);
      }}
      className="niche-canvas"
      aria-hidden="true"
    >
      <Environnement humeur={humeur} />
      <Lumieres humeur={humeur} />
      {cadrage === "fiche" ? (
        <CadrageFiche gabarit={gabarit} elevation={elevation} />
      ) : (
        <CadrageVitrine elevation={elevation} />
      )}
      <Plateau reduit={reduit} pose={pose ?? POSE_DEFAUT} cle={glb}>
        <Suspense fallback={null}>
          {glb && (
            <Modele
              key={glb}
              url={glb}
              progres={progres}
              onPret={onPret}
              couleur={couleur}
              cadrage={cadrage}
              onGabarit={surGabarit}
            />
          )}
        </Suspense>
      </Plateau>
    </Canvas>
  );
}

/** Environnement de studio local (RoomEnvironment), sans HDR distant. */
function installerEnvironnement({ gl, scene }: { gl: WebGLRenderer; scene: Scene }) {
  const pm = new PMREMGenerator(gl);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
}

/** L'exposition et l'environnement suivent l'émail, en douceur. */
function Environnement({ humeur }: { humeur: Humeur }) {
  useFrame(({ gl, scene }, dt) => {
    const k = 1 - Math.exp(-dt * 4);
    const nuit = humeur === "nuit";
    scene.environmentIntensity += ((nuit ? 0.85 : 0.5) - scene.environmentIntensity) * k;
    gl.toneMappingExposure += ((nuit ? 1.14 : 1.05) - gl.toneMappingExposure) * k;
  });
  return null;
}

function Lumieres({ humeur }: { humeur: Humeur }) {
  const cle = useRef<DirectionalLight>(null);
  const contre = useRef<DirectionalLight>(null);
  const rasant = useRef<DirectionalLight>(null);
  const ombre = useRef<ShadowMaterial>(null);
  const nuit = humeur === "nuit";

  useLayoutEffect(() => {
    cle.current?.color.set(nuit ? "#eef3ff" : "#fff0d8");
  }, [nuit]);

  // Transition douce de la lumière quand l'émail change.
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 4);
    if (contre.current) contre.current.intensity += ((nuit ? 3.6 : 0.5) - contre.current.intensity) * k;
    if (rasant.current) rasant.current.intensity += ((nuit ? 1.6 : 0) - rasant.current.intensity) * k;
    if (cle.current) cle.current.intensity += ((nuit ? 2.3 : 2.5) - cle.current.intensity) * k;
    if (ombre.current) ombre.current.opacity += ((nuit ? 0.5 : 0.32) - ombre.current.opacity) * k;
  });

  return (
    <>
      {/* Clé : fenêtre en haut à gauche de la niche */}
      <directionalLight
        ref={cle}
        position={[-2.4, 4.6, 3.2]}
        intensity={2.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-radius={7}
        // Sans biais, l'ombre propre de l'objet dessine une grille de points (acné) qui
        // interfère avec les stries des couches et produit un moiré.
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-2.5}
        shadow-camera-right={2.5}
        shadow-camera-top={2.5}
        shadow-camera-bottom={-2.5}
      />
      {/* Contre-jour froid : détache la silhouette du fond */}
      <directionalLight ref={contre} position={[2.6, 2.6, -3.2]} intensity={0.5} color={new Color("#dfe8f2")} />
      {/* Rasant de studio, à droite : souligne les stries des couches */}
      <directionalLight ref={rasant} position={[3.4, 0.9, 1.2]} intensity={0} color={new Color("#cfe0ff")} />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <shadowMaterial ref={ombre} opacity={0.32} />
      </mesh>
    </>
  );
}

/** Vitrine : l'objet est posé sur le seuil et occupe environ 65 % de la hauteur de la niche. */
function CadrageVitrine({ elevation }: { elevation?: number }) {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const d = aspect < 0.66 ? (6 * 0.66) / aspect : 6;
    if (elevation === undefined) {
      camera.position.set(0, 1.5, d);
    } else {
      // Même distance à la cible, sous l'élévation demandée.
      const r = Math.hypot(d, 1.5 - 0.92);
      camera.position.set(0, 0.92 + r * Math.sin(elevation), r * Math.cos(elevation));
    }
    camera.lookAt(0, 0.92, 0);
    camera.updateProjectionMatrix();
  }, [camera, size, elevation]);
  return null;
}

/** Part de la hauteur du champ que l'objet occupe au plus (fiche). */
const REMPLISSAGE_H = 0.8;
/** Demi-largeur du champ (coordonnées normalisées) que l'objet balaie au plus en tournant. */
const REMPLISSAGE_L = 0.92;
/** Bas du volume balayé dans le champ (coordonnées normalisées, -1 = bas du canvas, juste au-dessus du seuil). */
const SOL = -0.97;

/**
 * Fiche : élévation de la caméra selon la forme de l'objet. Un objet plat (dragon,
 * clips) se regarde de plus haut, comme sur l'aperçu de l'étagère ; un objet haut
 * (fusée, lampe) de trois-quarts à peine plongeant.
 */
function elevationPour({ r, h }: Gabarit): number {
  const plat = Math.min(1, Math.max(0, 1 - h / (2 * r)));
  return 0.4 + 0.26 * plat;
}

/** Points du volume balayé par l'objet en tournant : deux cercles de rayon r, au sol et à h. */
function pointsBalayes({ r, h }: Gabarit): Vector3[] {
  const pts: Vector3[] = [];
  for (let k = 0; k < 32; k++) {
    const a = (k / 32) * Math.PI * 2;
    pts.push(new Vector3(r * Math.cos(a), 0, r * Math.sin(a)), new Vector3(r * Math.cos(a), h, r * Math.sin(a)));
  }
  return pts;
}

/** Projette les points et rend leur boîte en coordonnées normalisées. */
function boiteEcran(camera: PerspectiveCamera, pts: Vector3[]) {
  let x = 0;
  let y0 = Infinity;
  let y1 = -Infinity;
  const v = new Vector3();
  for (const p of pts) {
    v.copy(p).project(camera);
    x = Math.max(x, Math.abs(v.x));
    y0 = Math.min(y0, v.y);
    y1 = Math.max(y1, v.y);
  }
  return { x, y0, y1 };
}

/**
 * Fiche : cadre la caméra sur le volume balayé par l'objet (rotation-invariant, donc
 * jamais coupé quand il tourne), de trois-quarts plongeant, puis descend l'objet pour
 * qu'il repose sur le sol de la niche, juste au-dessus du seuil.
 */
function CadrageFiche({ gabarit, elevation }: { gabarit: Gabarit | null; elevation?: number }) {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    if (!gabarit || !(camera instanceof PerspectiveCamera)) return;
    const pts = pointsBalayes(gabarit);
    const e = elevation ?? elevationPour(gabarit);
    const dir = new Vector3(0, Math.sin(e), Math.cos(e));
    const cible = new Vector3(0, gabarit.h / 2, 0);
    // r3f tient l'aspect de la caméra à jour avec `size` ; on recadre à chaque changement.
    camera.updateProjectionMatrix();
    const placer = (D: number) => {
      camera.position.copy(cible).addScaledVector(dir, D);
      camera.lookAt(cible);
      camera.updateMatrixWorld();
    };
    // Plus petite distance où l'objet tient dans le champ voulu, quelle que soit sa rotation.
    let lo = 0.5;
    let hi = 80;
    for (let n = 0; n < 40; n++) {
      const D = (lo + hi) / 2;
      placer(D);
      const b = boiteEcran(camera, pts);
      if (b.x > REMPLISSAGE_L || b.y1 - b.y0 > REMPLISSAGE_H * 2) lo = D;
      else hi = D;
    }
    const D = hi;
    placer(D);
    // Posé sur le sol : la caméra monte (translation) jusqu'à ce que le bas de l'objet touche SOL.
    const haut = new Vector3();
    for (let i = 0; i < 3; i++) {
      const b = boiteEcran(camera, pts);
      const demiH = Math.tan((camera.fov * Math.PI) / 360) * D;
      haut.setFromMatrixColumn(camera.matrixWorld, 1);
      cible.addScaledVector(haut, (b.y0 - SOL) * demiH);
      placer(D);
    }
  }, [camera, size, gabarit, elevation]);
  return null;
}

/** Plateau tournant : rotation lente et glisser pour tourner (pointeur, horizontal). */
function Plateau({
  reduit,
  pose,
  cle,
  children,
}: {
  reduit: boolean;
  pose: number;
  /** Change avec l'objet (son GLB) : la rotation repart alors de `pose`. */
  cle: string | null;
  children: React.ReactNode;
}) {
  const groupe = useRef<Group>(null);
  const glisse = useRef<number | null>(null);
  const el = useThree((s) => s.gl.domElement);

  // Chaque objet (et chaque nouvelle pose) repart de sa pose, pas de l'angle accumulé.
  useLayoutEffect(() => {
    if (groupe.current) groupe.current.rotation.y = pose;
  }, [pose, cle]);

  useEffect(() => {
    const bas = (e: PointerEvent) => {
      glisse.current = e.clientX;
      el.setPointerCapture(e.pointerId);
    };
    const haut = () => (glisse.current = null);
    const bouge = (e: PointerEvent) => {
      if (glisse.current === null || !groupe.current) return;
      groupe.current.rotation.y += (e.clientX - glisse.current) * 0.01;
      glisse.current = e.clientX;
    };
    el.addEventListener("pointerdown", bas);
    el.addEventListener("pointerup", haut);
    el.addEventListener("pointercancel", haut);
    el.addEventListener("pointermove", bouge);
    return () => {
      el.removeEventListener("pointerdown", bas);
      el.removeEventListener("pointerup", haut);
      el.removeEventListener("pointercancel", haut);
      el.removeEventListener("pointermove", bouge);
    };
  }, [el]);

  useFrame((_, dt) => {
    if (!reduit && glisse.current === null && groupe.current) groupe.current.rotation.y += dt * 0.22;
  });

  return (
    <group ref={groupe}>
      {children}
    </group>
  );
}

/** Pose ou retire un composant non imprimé (hors de l'état React). */
function montrer(maille: Mesh, visible: boolean) {
  maille.visible = visible;
}

function Modele({
  url,
  progres,
  onPret,
  couleur,
  cadrage,
  onGabarit,
}: {
  url: string;
  progres: RefObject<number>;
  onPret: (glb: string) => void;
  couleur?: string;
  cadrage: Cadrage;
  onGabarit: (g: Gabarit) => void;
}) {
  const { scene } = useGLTF(url, DECODEUR_DRACO);

  const { objet, materiaux, teintables, composants, h, r } = useMemo(() => {
    const objet = scene.clone(true);
    // Pose : centré en x/z, sur y = 0, à l'échelle de la niche (le GLB est en mètres).
    const boite = new Box3().setFromObject(objet);
    const taille = boite.getSize(new Vector3());
    const centre = boite.getCenter(new Vector3());
    const rayon = Math.hypot(taille.x, taille.z) / 2;
    // Vitrine : hauteur fixe. Fiche : sphère englobante de rayon 1, la caméra s'y cale.
    const ech =
      cadrage === "fiche"
        ? 1 / Math.max(Math.hypot(rayon, taille.y / 2), 1e-6)
        : Math.min(HAUTEUR / Math.max(taille.y, 1e-6), LARGEUR / Math.max(2 * rayon, 1e-6));
    objet.scale.setScalar(ech);
    objet.position.set(-centre.x * ech, -boite.min.y * ech, -centre.z * ech);
    objet.updateMatrixWorld(true);
    const h = taille.y * ech;
    const r = rayon * ech;
    const materiaux: Material[] = [];
    /** Matériaux des mailles imprimées, et si la maille est un creux (fente, gravure). */
    const teintables: { m: MeshStandardMaterial; creux: boolean }[] = [];
    /** Composants non imprimés (inserts, vis, presse-étoupe) : posés quand la couche les atteint. */
    const composants: { maille: Mesh; y: number }[] = [];
    objet.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      o.castShadow = true;
      o.receiveShadow = true;
      // Les mailles imprimées portent userData.imprime ; un GLB sans métadonnées est tout imprimé.
      const imprime = o.userData.imprime !== false;
      if (!imprime) {
        const b = new Box3().setFromObject(o);
        composants.push({ maille: o, y: (b.min.y + b.max.y) / 2 });
        return;
      }
      const cloner = (m: Material) => {
        const copie = m.clone();
        // Stries de couches : environ 110 couches sur la hauteur de l'objet (pas relevé à l'écran, voir plus bas).
        appliquerCouches(copie, { pas: h / 110, force: 0.16 });
        materiaux.push(copie);
        if (copie instanceof MeshStandardMaterial) teintables.push({ m: copie, creux: o.userData.role === "creux" });
        return copie;
      };
      o.material = Array.isArray(o.material) ? o.material.map(cloner) : cloner(o.material);
    });
    return { objet, materiaux, teintables, composants, h, r };
  }, [scene, cadrage]);

  useEffect(() => {
    onGabarit({ r, h });
  }, [onGabarit, r, h]);

  // Pas des stries : l'exagération voulue (h / 110), jamais moins de 4 px à l'écran (sinon moiré).
  const pasPose = useRef(0);
  useFrame(({ camera, size }) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const distance = camera.position.distanceTo(new Vector3(0, h / 2, 0));
    const pxParUnite = size.height / (2 * distance * Math.tan((camera.fov * Math.PI) / 360));
    const pas = pasPourEcran(h / 110, pxParUnite);
    if (Math.abs(pas - pasPose.current) <= pasPose.current * 0.01) return;
    pasPose.current = pas;
    for (const m of materiaux) appliquerCouches(m, { pas, force: 0.16 });
  });

  useEffect(() => {
    if (!couleur) return;
    const teinte = new Color(couleur);
    const creux = teinte.clone().multiplyScalar(0.55);
    for (const { m, creux: estCreux } of teintables) m.color.copy(estCreux ? creux : teinte);
  }, [teintables, couleur]);

  useFrame(() => {
    const p = progres.current ?? 1;
    const y = p >= 1 ? SANS_COUPE : p * h * 1.01;
    for (const m of materiaux) definirCoupe(m, y);
    for (const c of composants) montrer(c.maille, y >= c.y);
  });

  useEffect(() => {
    onPret(url);
  }, [objet, onPret, url]);

  return <primitive object={objet} />;
}
