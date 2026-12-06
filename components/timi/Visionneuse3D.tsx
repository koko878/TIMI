"use client";

import { Bounds, Center, ContactShadows, OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useMemo } from "react";
import { Color, Mesh, MeshStandardMaterial, type Material } from "three";
import { asset } from "@/lib/chemins";

/** Décodeur Draco auto-hébergé (public/draco/, copié depuis three) : aucun appel à un CDN tiers. */
const DECODEUR_DRACO = asset("/draco/");

/**
 * Visionneuse 3D d'un produit (GLB publié par l'Atelier).
 *
 * Ce module n'est jamais importé directement : VisuelProduit le charge avec
 * next/dynamic (ssr: false), et seulement si le produit a un GLB. Il pèse
 * plusieurs centaines de Ko (three.js) et n'apparaît donc sur aucune page
 * dont les produits n'ont pas de modèle 3D.
 *
 * L'objet est le vrai modèle (règle 2) ; seule la teinte du filament choisi
 * est appliquée à ses matériaux. Aucun environnement HDR distant n'est chargé.
 */
export default function Visionneuse3D({
  url,
  couleur,
  rotationAuto = true,
  onPret,
}: {
  url: string;
  couleur?: string;
  rotationAuto?: boolean;
  /** Appelé quand le modèle est affiché : l'image fixe peut alors s'effacer. */
  onPret?: () => void;
}) {
  const reduit = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: 32, position: [0, 0.6, 4] }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      className="size-full touch-pan-y"
      aria-hidden="true"
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <directionalLight position={[-4, 2, -3]} intensity={0.5} />
      <Suspense fallback={null}>
        <Bounds fit clip observe margin={1.25}>
          <Center>
            <Modele url={url} couleur={couleur} onPret={onPret} />
          </Center>
        </Bounds>
        <ContactShadows position={[0, -1, 0]} opacity={0.35} scale={6} blur={2.4} far={2} />
      </Suspense>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        autoRotate={rotationAuto && !reduit}
        autoRotateSpeed={1.1}
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 1.9}
      />
    </Canvas>
  );
}

function Modele({ url, couleur, onPret }: { url: string; couleur?: string; onPret?: () => void }) {
  const { scene } = useGLTF(url, DECODEUR_DRACO);
  const clone = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    if (!couleur) return;
    const teinte = new Color(couleur);
    // Seules les mailles imprimées prennent la couleur du filament ; les creux
    // (fentes, gravures) sont assombris ; les composants (inox, laiton, joints)
    // gardent leur matière.
    const creux = teinte.clone().multiplyScalar(0.55);
    clone.traverse((o) => {
      if (!(o instanceof Mesh) || o.userData.imprime === false) return;
      const couleurMaille = o.userData.role === "creux" ? creux : teinte;
      const appliquer = (m: Material) => {
        if (m instanceof MeshStandardMaterial) {
          const copie = m.clone();
          copie.color = couleurMaille;
          return copie;
        }
        return m;
      };
      o.material = Array.isArray(o.material) ? o.material.map(appliquer) : appliquer(o.material);
    });
  }, [clone, couleur]);

  useEffect(() => {
    onPret?.();
  }, [clone, onPret]);

  return <primitive object={clone} />;
}
