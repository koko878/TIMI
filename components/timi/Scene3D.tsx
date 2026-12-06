"use client";

import { useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import {
  ACESFilmicToneMapping,
  Box3,
  Color,
  Group,
  Mesh,
  MeshStandardMaterial,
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
import { appliquerCouches, definirCoupe, SANS_COUPE } from "@/lib/couches3d";

/** Décodeur Draco auto-hébergé (public/draco/) : aucun appel à un CDN tiers. */
const DECODEUR_DRACO = asset("/draco/");

export type Humeur = "zellige" | "nuit";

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
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      frameloop={actif ? "always" : "never"}
      camera={{ fov: 24, position: [0, 1.6, 6], near: 0.1, far: 100 }}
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
      <Cadrage />
      <Plateau reduit={reduit}>
        <Suspense fallback={null}>{glb && <Modele key={glb} url={glb} progres={progres} onPret={onPret} couleur={couleur} />}</Suspense>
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

/** L'objet est posé sur le seuil et occupe environ 65 % de la hauteur de la niche. */
function Cadrage() {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const d = aspect < 0.66 ? (6 * 0.66) / aspect : 6;
    camera.position.set(0, 1.5, d);
    camera.lookAt(0, 0.92, 0);
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

/** Plateau tournant : rotation lente et glisser pour tourner (pointeur, horizontal). */
function Plateau({ reduit, children }: { reduit: boolean; children: React.ReactNode }) {
  const groupe = useRef<Group>(null);
  const glisse = useRef<number | null>(null);
  const el = useThree((s) => s.gl.domElement);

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
    <group ref={groupe} rotation-y={-0.55}>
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
}: {
  url: string;
  progres: RefObject<number>;
  onPret: (glb: string) => void;
  couleur?: string;
}) {
  const { scene } = useGLTF(url, DECODEUR_DRACO);

  const { objet, materiaux, teintables, composants, h } = useMemo(() => {
    const objet = scene.clone(true);
    // Pose : centré en x/z, sur y = 0, à l'échelle de la niche (le GLB est en mètres).
    const boite = new Box3().setFromObject(objet);
    const taille = boite.getSize(new Vector3());
    const centre = boite.getCenter(new Vector3());
    const ech = Math.min(HAUTEUR / Math.max(taille.y, 1e-6), LARGEUR / Math.max(Math.hypot(taille.x, taille.z), 1e-6));
    objet.scale.setScalar(ech);
    objet.position.set(-centre.x * ech, -boite.min.y * ech, -centre.z * ech);
    objet.updateMatrixWorld(true);
    const h = taille.y * ech;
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
        // Stries de couches : environ 110 couches visibles sur la hauteur de la niche.
        appliquerCouches(copie, { pas: h / 110, force: 0.16 });
        materiaux.push(copie);
        if (copie instanceof MeshStandardMaterial) teintables.push({ m: copie, creux: o.userData.role === "creux" });
        return copie;
      };
      o.material = Array.isArray(o.material) ? o.material.map(cloner) : cloner(o.material);
    });
    return { objet, materiaux, teintables, composants, h };
  }, [scene]);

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
