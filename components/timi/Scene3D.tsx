"use client";

import { useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
  ACESFilmicToneMapping,
  Box3,
  CanvasTexture,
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
import { OSCILLATION_FICHE } from "@/lib/poses3d";

/** Décodeur Draco auto-hébergé (public/draco/) : aucun appel à un CDN tiers. */
const DECODEUR_DRACO = asset("/draco/");

export type Humeur = "zellige" | "nuit";

/**
 * Cadrage de la scène :
 * - « vitrine » (Niche3D) : l'objet remplit la niche à hauteur fixe, caméra presque frontale ;
 * - « fiche » (NicheFiche) : l'objet oscille d'environ ±35° autour de sa pose de repos
 *   (celle de son alvéole), et la caméra cadre sa boîte sur ce seul balayage, de
 *   trois-quarts plongeante : il occupe environ 60 % de la largeur de la niche, posé
 *   sur le seuil avec une ombre de contact.
 */
export type Cadrage = "vitrine" | "fiche";

/**
 * L'objet posé (centré en x/z, sur y = 0), en unités monde : demi-largeurs et hauteur de
 * sa boîte, et un échantillon de ses sommets (cadrage au plus juste d'un objet allongé,
 * dont la boîte tournée déborderait largement de la forme).
 */
type Gabarit = { dx: number; dz: number; h: number; points: Vector3[] };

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
        <CadrageFiche gabarit={gabarit} elevation={elevation} pose={pose ?? POSE_DEFAUT} />
      ) : (
        <CadrageVitrine elevation={elevation} />
      )}
      <Plateau
        reduit={reduit}
        pose={pose ?? POSE_DEFAUT}
        cle={glb}
        amplitude={cadrage === "fiche" ? OSCILLATION_FICHE : undefined}
      >
        {cadrage === "fiche" && gabarit && <OmbreContact gabarit={gabarit} humeur={humeur} />}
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

/** Part de la hauteur du champ que l'objet occupe au plus, sur tout son balayage (fiche). */
const REMPLISSAGE_H = 0.74;
/** Demi-largeur du champ (coordonnées normalisées) occupée dans la pose de repos : 60 % de la niche. */
const LARGEUR_REPOS = 0.6;
/** Demi-largeur du champ que l'objet ne dépasse jamais en oscillant (ni coupé, ni collé aux piédroits). */
const LARGEUR_MAX = 0.82;
/** Bas de l'objet au repos (coordonnées normalisées, -1 = bas du canvas, le seuil) : la place de l'ombre de contact. */
const SOL = -0.86;
/** Plus bas que l'objet descend en oscillant (une pointe qui avance vers le visiteur). */
const SOL_MIN = -0.98;

/**
 * Fiche : élévation de la caméra selon la forme de l'objet. Un objet plat (dragon,
 * clips) se regarde de plus haut, comme sur l'aperçu de l'étagère ; un objet haut
 * (fusée, lampe) de trois-quarts à peine plongeant.
 */
function elevationPour({ dx, dz, h }: Gabarit): number {
  const plat = Math.min(1, Math.max(0, 1 - h / (2 * Math.hypot(dx, dz))));
  return 0.4 + 0.26 * plat;
}

/** Les sommets échantillonnés de l'objet, tournés de `angle` (rotation Y du plateau). */
function tourner(points: Vector3[], angle: number): Vector3[] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return points.map((p) => new Vector3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c));
}

/** Projette les points et rend leur boîte en coordonnées normalisées. */
function boiteEcran(camera: PerspectiveCamera, pts: Vector3[]) {
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  const v = new Vector3();
  for (const p of pts) {
    v.copy(p).project(camera);
    x0 = Math.min(x0, v.x);
    x1 = Math.max(x1, v.x);
    y0 = Math.min(y0, v.y);
    y1 = Math.max(y1, v.y);
  }
  return { x0, x1, y0, y1 };
}

/**
 * Fiche : cadre la caméra sur l'objet dans sa pose de repos (environ 60 % de la largeur
 * de la niche, centré), de trois-quarts plongeant, posé sur le sol juste au-dessus du
 * seuil ; puis vérifie que l'oscillation (±35°) ne le fait jamais sortir du champ.
 */
function CadrageFiche({ gabarit, elevation, pose }: { gabarit: Gabarit | null; elevation?: number; pose: number }) {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    if (!gabarit || !(camera instanceof PerspectiveCamera)) return;
    const repos = tourner(gabarit.points, pose);
    const balayage: Vector3[] = [];
    for (let k = 0; k <= 8; k++) balayage.push(...tourner(gabarit.points, pose + OSCILLATION_FICHE * (k / 4 - 1)));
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
    const droite = new Vector3();
    const haut = new Vector3();
    const glisser = (b: ReturnType<typeof boiteEcran>, D: number, bas: number) => {
      const demiH = Math.tan((camera.fov * Math.PI) / 360) * D;
      droite.setFromMatrixColumn(camera.matrixWorld, 0);
      haut.setFromMatrixColumn(camera.matrixWorld, 1);
      cible.addScaledVector(droite, ((b.x0 + b.x1) / 2) * demiH * camera.aspect);
      cible.addScaledVector(haut, (b.y0 - bas) * demiH);
      placer(D);
    };
    let D = 5;
    for (let i = 0; i < 4; i++) {
      // Plus petite distance où l'objet au repos tient dans 60 % de la largeur, et où son
      // balayage tient dans le champ.
      let lo = 0.3;
      let hi = 80;
      for (let n = 0; n < 40; n++) {
        D = (lo + hi) / 2;
        placer(D);
        const r = boiteEcran(camera, repos);
        const b = boiteEcran(camera, balayage);
        const trop =
          r.x1 - r.x0 > LARGEUR_REPOS * 2 ||
          Math.max(Math.abs(b.x0 - (r.x0 + r.x1) / 2), Math.abs(b.x1 - (r.x0 + r.x1) / 2)) > LARGEUR_MAX ||
          b.y1 - b.y0 > REMPLISSAGE_H * 2;
        if (trop) lo = D;
        else hi = D;
      }
      D = hi;
      placer(D);
      // Centré sur la pose de repos, posé sur SOL.
      glisser(boiteEcran(camera, repos), D, SOL);
      // L'oscillation ne doit pas passer sous le seuil.
      const b = boiteEcran(camera, balayage);
      if (b.y0 < SOL_MIN) glisser({ ...b, x0: 0, x1: 0 }, D, SOL_MIN);
    }
  }, [camera, size, gabarit, elevation, pose]);
  return null;
}

/** Texture d'ombre de contact : une tache radiale douce, partagée. */
let textureOmbre: CanvasTexture | null = null;
function ombreRadiale(): CanvasTexture {
  if (textureOmbre) return textureOmbre;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const k = c.getContext("2d");
  if (k) {
    const g = k.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.5, "rgba(255,255,255,0.5)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    k.fillStyle = g;
    k.fillRect(0, 0, 128, 128);
  }
  textureOmbre = new CanvasTexture(c);
  return textureOmbre;
}

/**
 * Ombre de contact sous l'objet (fiche) : elle tourne avec lui et pose l'objet sur le
 * seuil. Teintée dans l'émail de la niche, jamais un noir neutre.
 */
function OmbreContact({ gabarit, humeur }: { gabarit: Gabarit; humeur: Humeur }) {
  const carte = useMemo(() => ombreRadiale(), []);
  const nuit = humeur === "nuit";
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.002} scale={[gabarit.dx * 2.5, gabarit.dz * 2.5, 1]} renderOrder={-1}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        map={carte}
        color={nuit ? "#081322" : "#03241b"}
        transparent
        opacity={nuit ? 0.55 : 0.5}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

/** Pulsation de l'oscillation de la fiche (rad/s) : un aller-retour en 16 s environ. */
const PULSATION = 0.4;

/**
 * Plateau : rotation lente et glisser pour tourner (pointeur, horizontal).
 * Avec `amplitude` (fiche), l'objet oscille autour de `pose` au lieu de faire le tour,
 * et le glisser reste dans ce balayage (le cadrage ne le couperait pas).
 */
function Plateau({
  reduit,
  pose,
  cle,
  amplitude,
  children,
}: {
  reduit: boolean;
  pose: number;
  /** Change avec l'objet (son GLB) : la rotation repart alors de `pose`. */
  cle: string | null;
  amplitude?: number;
  children: React.ReactNode;
}) {
  const groupe = useRef<Group>(null);
  const glisse = useRef<number | null>(null);
  /** Oscillation : écart à la pose (radians) et phase de la sinusoïde. */
  const ecart = useRef(0);
  const phase = useRef(0);
  const el = useThree((s) => s.gl.domElement);

  // Chaque objet (et chaque nouvelle pose) repart de sa pose, pas de l'angle accumulé.
  useLayoutEffect(() => {
    ecart.current = 0;
    phase.current = 0;
    if (groupe.current) groupe.current.rotation.y = pose;
  }, [pose, cle]);

  useEffect(() => {
    const bas = (e: PointerEvent) => {
      glisse.current = e.clientX;
      el.setPointerCapture(e.pointerId);
    };
    const haut = () => {
      glisse.current = null;
      // L'oscillation reprend là où le glisser a laissé l'objet, sans à-coup.
      if (amplitude) phase.current = Math.asin(Math.max(-1, Math.min(1, ecart.current / amplitude)));
    };
    const bouge = (e: PointerEvent) => {
      if (glisse.current === null || !groupe.current) return;
      const d = (e.clientX - glisse.current) * 0.01;
      glisse.current = e.clientX;
      if (amplitude) {
        ecart.current = Math.max(-amplitude, Math.min(amplitude, ecart.current + d));
        groupe.current.rotation.y = pose + ecart.current;
      } else groupe.current.rotation.y += d;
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
  }, [el, amplitude, pose]);

  useFrame((_, dt) => {
    if (reduit || glisse.current !== null || !groupe.current) return;
    if (!amplitude) {
      groupe.current.rotation.y += dt * 0.22;
      return;
    }
    phase.current += dt * PULSATION;
    ecart.current = amplitude * Math.sin(phase.current);
    groupe.current.rotation.y = pose + ecart.current;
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

  const { objet, materiaux, teintables, composants, h, dx, dz, points } = useMemo(() => {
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
    const dx = (taille.x / 2) * ech;
    const dz = (taille.z / 2) * ech;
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
    // Échantillon des sommets (au plus ~600), pour le cadrage de la fiche.
    const points: Vector3[] = [];
    if (cadrage === "fiche") {
      let total = 0;
      objet.traverse((o) => {
        if (o instanceof Mesh) total += o.geometry.attributes.position?.count ?? 0;
      });
      const pas = Math.max(1, Math.floor(total / 600));
      objet.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        const pos = o.geometry.attributes.position;
        if (!pos) return;
        for (let i = 0; i < pos.count; i += pas) points.push(new Vector3().fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld));
      });
    }
    return { objet, materiaux, teintables, composants, h, dx, dz, points };
  }, [scene, cadrage]);

  useEffect(() => {
    onGabarit({ dx, dz, h, points });
  }, [onGabarit, dx, dz, h, points]);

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
