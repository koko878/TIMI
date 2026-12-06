"use client";

/*
 * Adapté de Neon Flow (21st.dev, curseur à tubes de `threejs-components`) :
 * des tubes qui suivent le curseur ; un clic change leurs couleurs.
 * Adaptation TIMI : ce sont des filaments d'impression, aux couleurs des
 * bobines en stock (content/settings.json), mats, posés sur le mur de chaux :
 * pas de néon, pas de fond noir. Écrit avec le three.js du projet (aucun
 * script de CDN, pas de three r128). Un clic change de bobine. Chargé en
 * différé, sur ordinateur seulement (voir components/timi/FilamentDiffere.tsx).
 */

import { useEffect, useRef } from "react";
import {
  AmbientLight,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";

const POINTS = 36;
const FILS = 3;

export default function FilamentCurseur({ couleurs }: { couleurs: string[] }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || couleurs.length === 0) return;
    const rendu = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    rendu.setPixelRatio(Math.min(2, window.devicePixelRatio));
    const scene = new Scene();
    const camera = new OrthographicCamera(0, 1, 0, 1, -100, 100);
    scene.add(new AmbientLight("#fff6e8", 1.4));
    const cle = new DirectionalLight("#fff0d8", 2.2);
    cle.position.set(-0.4, -0.8, 1);
    scene.add(cle);

    let bobine = 0;
    const cible = new Vector3(window.innerWidth / 2, window.innerHeight / 2, 0);
    const fils = Array.from({ length: FILS }, (_, i) => {
      const materiau = new MeshStandardMaterial({ roughness: 0.62, metalness: 0 });
      const maille = new Mesh(new TubeGeometry(), materiau);
      scene.add(maille);
      return {
        materiau,
        maille,
        tete: cible.clone(),
        points: Array.from({ length: POINTS }, () => cible.clone()),
        raideur: 0.22 - i * 0.05,
        rayon: 3.2 - i * 0.7,
        decalage: (i - 1) * 7,
      };
    });
    const teindre = () =>
      fils.forEach((f, i) => f.materiau.color.copy(new Color(couleurs[(bobine + i) % couleurs.length])));
    teindre();

    const dimensionner = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      rendu.setSize(w, h, false);
      camera.right = w;
      camera.bottom = h;
      camera.updateProjectionMatrix();
    };
    dimensionner();

    const bouge = (e: PointerEvent) => cible.set(e.clientX, e.clientY, 0);
    const clic = () => {
      bobine = (bobine + 1) % couleurs.length;
      teindre();
    };
    window.addEventListener("pointermove", bouge);
    window.addEventListener("pointerdown", clic);
    window.addEventListener("resize", dimensionner);

    let image = 0;
    const tic = () => {
      for (const f of fils) {
        f.tete.lerp(new Vector3(cible.x + f.decalage, cible.y - f.decalage * 0.6, 0), f.raideur);
        f.points.pop();
        f.points.unshift(f.tete.clone());
        // Le fil se resserre derrière la tête quand le curseur s'arrête.
        for (let i = 1; i < f.points.length; i++) f.points[i].lerp(f.points[i - 1], 0.18);
        const courbe = new CatmullRomCurve3(f.points.map((p) => p.clone()));
        f.maille.geometry.dispose();
        f.maille.geometry = new TubeGeometry(courbe, 64, f.rayon, 8, false);
      }
      rendu.render(scene, camera);
      image = requestAnimationFrame(tic);
    };
    const visibilite = () => {
      cancelAnimationFrame(image);
      if (!document.hidden) image = requestAnimationFrame(tic);
    };
    document.addEventListener("visibilitychange", visibilite);
    image = requestAnimationFrame(tic);

    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener("pointermove", bouge);
      window.removeEventListener("pointerdown", clic);
      window.removeEventListener("resize", dimensionner);
      document.removeEventListener("visibilitychange", visibilite);
      for (const f of fils) {
        f.maille.geometry.dispose();
        f.materiau.dispose();
      }
      rendu.dispose();
    };
  }, [couleurs]);

  return <canvas ref={ref} aria-hidden="true" className="filament-curseur" />;
}
