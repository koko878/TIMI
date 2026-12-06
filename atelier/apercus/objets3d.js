// Objets du catalogue TIMI modélisés en procédural pour les maquettes de direction.
// Ce sont des aperçus : les vrais GLB viendront de l'Atelier (fichiers d'impression).
// Chaque matériau porte des lignes de couches horizontales (0,2 mm à l'échelle de l'objet).
import * as THREE from "three";
import { RoomEnvironment } from "./RoomEnvironment.js";
import { RoundedBoxGeometry } from "./RoundedBoxGeometry.js";

export { THREE };

/** Matériau PLA mat avec lignes de couches en coordonnées monde. */
export function pla(couleur, { pas = 0.012, force = 0.16, rugosite = 0.62, brillance = 0.0 } = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(couleur),
    roughness: rugosite,
    metalness: 0,
    clearcoat: brillance,
    clearcoatRoughness: 0.4,
    sheen: 0.25,
    sheenRoughness: 0.8,
  });
  m.onBeforeCompile = (s) => {
    s.uniforms.uPas = { value: pas };
    s.uniforms.uForce = { value: force };
    s.uniforms.uCoupe = m.userData.coupe ?? (m.userData.coupe = { value: 99 });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vMonde;")
      .replace(
        "#include <worldpos_vertex>",
        "#include <worldpos_vertex>\nvMonde = (modelMatrix * vec4(transformed, 1.0)).xyz;",
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vMonde;\nuniform float uPas;\nuniform float uForce;\nuniform float uCoupe;",
      )
      .replace(
        "#include <clipping_planes_fragment>",
        "#include <clipping_planes_fragment>\nif (vMonde.y > uCoupe) discard;",
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        float ph = vMonde.y / uPas;
        float f = fract(ph);
        float sillon = smoothstep(0.0, 0.18, f) * smoothstep(1.0, 0.82, f);
        normal = normalize(normal + vec3(0.0, (f - 0.5) * uForce * 2.2, 0.0));
        diffuseColor.rgb *= mix(0.80, 1.0, sillon);`,
      );
  };
  m.side = THREE.DoubleSide;
  return m;
}

/** Fixe la hauteur d'impression visible (révélation couche par couche). */
export function couper(objet, y) {
  objet.traverse((o) => {
    if (o.material?.userData?.coupe) o.material.userData.coupe.value = y;
    else if (o.material) (o.material.userData.coupe ??= { value: y });
  });
}

function boite(objet) {
  return new THREE.Box3().setFromObject(objet);
}

/** Pose l'objet sur y = 0 et le centre en x/z. */
export function poser(objet) {
  const b = boite(objet);
  const c = b.getCenter(new THREE.Vector3());
  objet.position.x -= c.x;
  objet.position.z -= c.z;
  objet.position.y -= b.min.y;
  const g = new THREE.Group();
  g.add(objet);
  return g;
}

// ---------------------------------------------------------------- objets

export function fusee(couleurs = { corps: "#3D5AFE", ailerons: "#FF5DA2", hublot: "#FFC93C" }) {
  const g = new THREE.Group();
  const profil = [];
  const H = 1.6;
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const y = t * H;
    let r = 0.34 * Math.sin(Math.min(1, (t + 0.08) * 1.25) * Math.PI * 0.62);
    if (t > 0.72) r *= Math.cos(((t - 0.72) / 0.28) * Math.PI * 0.5) ** 0.8;
    profil.push(new THREE.Vector2(Math.max(0.001, r + 0.06 * (t < 0.08 ? 1 : 0)), y));
  }
  const corps = new THREE.Mesh(new THREE.LatheGeometry(profil, 72), pla(couleurs.corps));
  g.add(corps);
  const forme = new THREE.Shape();
  forme.moveTo(0, 0);
  forme.lineTo(0.32, -0.05);
  forme.quadraticCurveTo(0.36, 0.2, 0.0, 0.55);
  forme.lineTo(0, 0);
  for (let k = 0; k < 3; k++) {
    const a = new THREE.Mesh(
      new THREE.ExtrudeGeometry(forme, { depth: 0.07, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }),
      pla(couleurs.ailerons),
    );
    a.position.y = 0.05;
    const piv = new THREE.Group();
    a.position.x = 0.26;
    a.position.z = -0.035;
    piv.add(a);
    piv.rotation.y = (k * Math.PI * 2) / 3;
    g.add(piv);
  }
  const hublot = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 16, 48), pla(couleurs.hublot));
  hublot.position.set(0, 0.92, 0.31);
  hublot.rotation.x = -0.12;
  g.add(hublot);
  const vitre = new THREE.Mesh(
    new THREE.CircleGeometry(0.1, 40),
    new THREE.MeshPhysicalMaterial({ color: "#cfe3ff", roughness: 0.1, transmission: 0.2, clearcoat: 1 }),
  );
  vitre.position.set(0, 0.92, 0.3);
  vitre.rotation.x = -0.12;
  g.add(vitre);
  // fente de tirelire
  const fente = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.05), new THREE.MeshStandardMaterial({ color: "#111" }));
  fente.position.set(0, 1.36, 0.0);
  fente.rotation.y = Math.PI / 2;
  g.add(fente);
  return poser(g);
}

export function lune(couleur = "#FFC93C") {
  const s = new THREE.Shape();
  s.absarc(0, 0, 0.7, Math.PI * 0.35, Math.PI * 1.65, false);
  const trou = new THREE.Path();
  s.absarc(0.28, 0.0, 0.58, Math.PI * 1.45, Math.PI * 0.55, true);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.28, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 6, curveSegments: 64 });
  geo.translate(0, 0, -0.14);
  const m = new THREE.Mesh(geo, pla(couleur, { brillance: 0.1 }));
  m.rotation.z = -0.25;
  const g = new THREE.Group();
  g.add(m);
  const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.14, 64), pla("#F4EEE2"));
  socle.position.y = -0.78;
  g.add(socle);
  return poser(g);
}

export function dragon(couleur = "#1FB57A", ventre = "#FFC93C") {
  const g = new THREE.Group();
  const n = 14;
  const courbe = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-1.1, 0.0, 0.2),
      new THREE.Vector3(-0.6, 0.18, -0.2),
      new THREE.Vector3(-0.1, 0.05, 0.25),
      new THREE.Vector3(0.4, 0.22, -0.1),
      new THREE.Vector3(0.85, 0.42, 0.05),
    ],
    false,
  );
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const p = courbe.getPoint(t);
    const r = 0.09 + 0.12 * Math.sin(Math.PI * Math.min(1, t * 1.15));
    const seg = new THREE.Mesh(new RoundedBoxGeometry(r * 1.7, r * 1.5, r * 1.3, 3, r * 0.45), pla(i % 2 ? couleur : couleur));
    seg.position.copy(p);
    seg.position.y += r * 0.75;
    const tan = courbe.getTangent(t);
    seg.rotation.y = Math.atan2(-tan.z, tan.x);
    g.add(seg);
    // épine
    const ep = new THREE.Mesh(new THREE.ConeGeometry(r * 0.35, r * 0.8, 4), pla(ventre));
    ep.position.copy(seg.position);
    ep.position.y += r * 0.95;
    g.add(ep);
    // articulation
    if (i < n - 1) {
      const art = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.32, r * 0.32, r * 1.45, 20), pla(ventre));
      const p2 = courbe.getPoint((i + 0.5) / (n - 1));
      art.position.copy(p2);
      art.position.y += r * 0.75;
      art.rotation.x = Math.PI / 2;
      g.add(art);
    }
  }
  // tête
  const tete = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.32, 0.34, 4, 0.1), pla(couleur));
  const pt = courbe.getPoint(1);
  tete.position.set(pt.x + 0.25, pt.y + 0.36, pt.z);
  tete.rotation.z = 0.2;
  g.add(tete);
  for (const z of [-0.1, 0.1]) {
    const corne = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.24, 12), pla(ventre));
    corne.position.set(pt.x + 0.1, pt.y + 0.6, pt.z + z);
    corne.rotation.z = 0.5;
    g.add(corne);
    const oeil = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), new THREE.MeshStandardMaterial({ color: "#141414", roughness: 0.3 }));
    oeil.position.set(pt.x + 0.36, pt.y + 0.44, pt.z + z * 1.5);
    g.add(oeil);
  }
  return poser(g);
}

export function supportGuidon(couleur = "#1E2227") {
  const g = new THREE.Group();
  const mat = pla(couleur, { rugosite: 0.75 });
  const berceau = new THREE.Mesh(new RoundedBoxGeometry(0.95, 1.4, 0.12, 4, 0.05), mat);
  berceau.position.y = 0.85;
  g.add(berceau);
  for (const [x, y, w, h] of [
    [-0.5, 0.85, 0.08, 1.3],
    [0.5, 0.85, 0.08, 1.3],
  ]) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.28, 3, 0.03), mat);
    b.position.set(x, y, 0.08);
    g.add(b);
  }
  for (const y of [0.14, 1.56]) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(1.08, 0.09, 0.3, 3, 0.03), mat);
    b.position.set(0, y, 0.08);
    g.add(b);
  }
  const bras = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.45, 32), mat);
  bras.rotation.x = Math.PI / 2;
  bras.position.set(0, 0.85, -0.25);
  g.add(bras);
  const collier = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.07, 20, 48), mat);
  collier.position.set(0, 0.85, -0.52);
  collier.rotation.y = Math.PI / 2;
  g.add(collier);
  const tube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135, 0.135, 2.6, 40),
    new THREE.MeshStandardMaterial({ color: "#6c7178", metalness: 0.9, roughness: 0.32 }),
  );
  tube.rotation.z = Math.PI / 2;
  tube.position.set(0, 0.85, -0.52);
  g.add(tube);
  return poser(g);
}

export function boitier(couleur = "#15181C", joint = "#C6FF3D") {
  const g = new THREE.Group();
  const mat = pla(couleur, { rugosite: 0.7 });
  const bas = new THREE.Mesh(new RoundedBoxGeometry(1.3, 0.5, 0.9, 5, 0.1), mat);
  bas.position.y = 0.25;
  g.add(bas);
  const j = new THREE.Mesh(new RoundedBoxGeometry(1.32, 0.04, 0.92, 4, 0.08), pla(joint, { rugosite: 0.5 }));
  j.position.y = 0.52;
  g.add(j);
  const couvercle = new THREE.Mesh(new RoundedBoxGeometry(1.3, 0.22, 0.9, 5, 0.1), mat);
  couvercle.position.y = 0.65;
  g.add(couvercle);
  for (const x of [-0.45, 0.45])
    for (const z of [-0.3, 0.3]) {
      const v = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 6), new THREE.MeshStandardMaterial({ color: "#9aa3ab", metalness: 0.9, roughness: 0.3 }));
      v.position.set(x, 0.775, z);
      g.add(v);
    }
  const presse = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.18, 6), mat);
  presse.rotation.z = Math.PI / 2;
  presse.position.set(0.72, 0.25, 0);
  g.add(presse);
  return poser(g);
}

export function lampePrenom(prenom = "LINA", couleurs = ["#FF5DA2", "#3D5AFE", "#FFC93C", "#1FB57A"]) {
  // Lettres extrudées depuis un canvas (pas de dépendance de police 3D).
  const g = new THREE.Group();
  let x = 0;
  [...prenom].forEach((ch, i) => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const k = c.getContext("2d");
    k.fillStyle = "#000";
    k.font = "900 230px 'Bricolage Grotesque Variable', 'Arial Black', sans-serif";
    k.textBaseline = "alphabetic";
    const w = k.measureText(ch).width;
    k.fillText(ch, (256 - w) / 2, 220);
    const forme = contourDepuisCanvas(k, 256);
    const geo = new THREE.ExtrudeGeometry(forme, { depth: 0.22, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 4 });
    const m = new THREE.Mesh(geo, pla(couleurs[i % couleurs.length]));
    m.position.x = x - (256 - w) / 2 / 256;
    g.add(m);
    x += (w / 256) * 1.0 + 0.06;
  });
  const socle = new THREE.Mesh(new RoundedBoxGeometry(x + 0.2, 0.16, 0.5, 4, 0.05), pla("#F4EEE2"));
  socle.position.set(x / 2 - 0.03, -0.08, 0.11);
  g.add(socle);
  return poser(g);
}

// Contour grossier d'un glyphe : marche sur une grille, produit des carrés fusionnés par rangées.
function contourDepuisCanvas(k, n) {
  const d = k.getImageData(0, 0, n, n).data;
  const pas = 4;
  const s = new THREE.Shape();
  const formes = [];
  for (let y = 0; y < n; y += pas) {
    let debut = -1;
    for (let x = 0; x <= n; x += pas) {
      const plein = x < n && d[(y * n + x) * 4 + 3] > 128;
      if (plein && debut < 0) debut = x;
      if (!plein && debut >= 0) {
        formes.push([debut, y, x, y + pas]);
        debut = -1;
      }
    }
  }
  // Retourne un ensemble de rectangles comme trous-free shapes successifs
  const compose = new THREE.Shape();
  const sh = [];
  for (const [x0, y0, x1, y1] of formes) {
    const r = new THREE.Shape();
    const X0 = x0 / n, X1 = x1 / n, Y0 = 1 - y1 / n, Y1 = 1 - y0 / n;
    r.moveTo(X0, Y0);
    r.lineTo(X1, Y0);
    r.lineTo(X1, Y1);
    r.lineTo(X0, Y1);
    r.lineTo(X0, Y0);
    sh.push(r);
  }
  return sh;
}

export const CATALOGUE = {
  "dragon-articule": { nom: "Dragon articulé", prix: 99, fabrique: () => dragon() },
  "fusee-tirelire": { nom: "Fusée tirelire", prix: 129, fabrique: () => fusee() },
  "veilleuse-lune": { nom: "Veilleuse lune", prix: 149, fabrique: () => lune() },
  "support-telephone-guidon": { nom: "Support téléphone guidon", prix: 129, fabrique: () => supportGuidon() },
  "boitier-electronique-etanche": { nom: "Boîtier électronique étanche", prix: 149, fabrique: () => boitier() },
};

/**
 * Crée une scène studio dans un élément : objet posé, lumière douce, sol qui reçoit l'ombre.
 * opts: { fond: couleur|null (transparent), sol: couleur, env: intensité, rotation: vitesse, camera: [x,y,z], cible:[x,y,z], impression: bool }
 */
export function studio(el, objet, opts = {}) {
  const {
    fond = null,
    sol = null,
    rotation = 0.25,
    impression = true,
    distance = 4.3,
    hauteur = 1.1,
    expo = 1.0,
    lumiere = "#ffffff",
    contre = null,
    rotY = -0.5,
  } = opts;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: fond === null, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = expo;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
  const scene = new THREE.Scene();
  if (fond) scene.background = new THREE.Color(fond);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const cle = new THREE.DirectionalLight(lumiere, 2.2);
  cle.position.set(2.5, 4.5, 3);
  cle.castShadow = true;
  cle.shadow.mapSize.set(2048, 2048);
  cle.shadow.radius = 6;
  cle.shadow.camera.left = cle.shadow.camera.bottom = -3;
  cle.shadow.camera.right = cle.shadow.camera.top = 3;
  scene.add(cle);
  if (contre) {
    const c = new THREE.DirectionalLight(contre, 2.4);
    c.position.set(-3, 2, -3);
    scene.add(c);
  }
  const ombreSol = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    sol ? new THREE.MeshStandardMaterial({ color: sol, roughness: 0.95 }) : new THREE.ShadowMaterial({ opacity: 0.22 }),
  );
  ombreSol.rotation.x = -Math.PI / 2;
  ombreSol.receiveShadow = true;
  scene.add(ombreSol);
  const b = new THREE.Box3().setFromObject(objet);
  const taille = b.getSize(new THREE.Vector3());
  const ech = 1.6 / Math.max(taille.x, taille.y, taille.z);
  objet.scale.setScalar(ech);
  objet.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  objet.rotation.y = rotY;
  scene.add(objet);
  const h = taille.y * ech;
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(0, hauteur + h * 0.35, distance);
  camera.lookAt(0, h * 0.45, 0);
  const t0 = performance.now();
  const duree = 2600;
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches || opts.statique;
  function taille2() {
    const w = el.clientWidth, hh = el.clientHeight;
    renderer.setSize(w, hh, false);
    camera.aspect = w / hh;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(taille2).observe(el);
  taille2();
  let glisse = null, vitesse = rotation;
  el.addEventListener("pointerdown", (e) => (glisse = e.clientX));
  addEventListener("pointerup", () => (glisse = null));
  addEventListener("pointermove", (e) => {
    if (glisse !== null) {
      objet.rotation.y += (e.clientX - glisse) * 0.01;
      glisse = e.clientX;
    }
  });
  function boucle(t) {
    const p = reduit || !impression ? 1 : Math.min(1, (t - t0) / duree);
    const e = 1 - Math.pow(1 - p, 3);
    couper(objet, p >= 1 ? 99 : e * h * 1.02);
    if (!reduit && glisse === null) objet.rotation.y += vitesse * 0.01;
    renderer.render(scene, camera);
    if (!reduit) requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
  if (reduit) setTimeout(() => boucle(performance.now()), 50);
  return { scene, camera, renderer, objet };
}
