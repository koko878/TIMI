// Objets du catalogue TIMI modélisés en procédural (aperçus, pas des fichiers d'impression).
// Les vrais GLB viendront de l'Atelier. Ces modèles sont des approximations honnêtes :
// le site doit afficher « Aperçu 3D, rendu final à venir » tant qu'un produit n'a pas de rendu Blender.
//
// Unités : chaque objet est construit en millimètres, puis mis à l'échelle réelle (mètres) par
// atelier/apercus/rendu.html d'après dimensions_mm. Un objet imprimé en une couleur (couleurs_ams = 1)
// est rendu d'une seule couleur ; seuls les composants non imprimés (joint, vis, insert) diffèrent.
// Les éléments de décor (tube de guidon) portent userData.decor = true et ne vont pas dans le GLB.
//
// Imports résolus par une import map : "three" et "three/addons/" (voir rendu.html).
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export { THREE };

/** Hauteur de couche réelle de l'imprimante (0,2 mm), en mètres. */
export const HAUTEUR_COUCHE_M = 0.0002;

/**
 * Matériau PLA mat avec lignes de couches en coordonnées monde.
 * Même patch que lib/couches3d.ts (appliquerCouches) : garder les deux identiques.
 */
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
  const u = { uPas: { value: pas }, uForce: { value: force }, uCoupe: { value: 99 } };
  m.userData.couches = u;
  m.userData.coupe = u.uCoupe;
  m.userData.imprime = true;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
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

/**
 * Matériau sans lignes de couches : composant non imprimé (joint, vis, insert) ou « creux »
 * (ombre dans la matière : yeux, fente, bouche). Le nom suit dans le GLB.
 */
function composant(couleur, { metal = 0, rugosite = 0.5, nom = "composant" } = {}) {
  return new THREE.MeshStandardMaterial({ name: nom, color: new THREE.Color(couleur), metalness: metal, roughness: rugosite });
}

/** Version assombrie d'une couleur (creux, ombres portées dans la matière). */
function sombre(couleur, k = 0.38) {
  return new THREE.Color(couleur).multiplyScalar(k);
}

/** Fixe la hauteur d'impression visible (révélation couche par couche). */
export function couper(objet, y) {
  objet.traverse((o) => {
    if (o.material?.userData?.coupe) o.material.userData.coupe.value = y;
  });
}

/** Règle le pas des lignes de couches (unités monde) sur tous les matériaux imprimés. */
export function reglerCouches(objet, pas, force) {
  objet.traverse((o) => {
    const u = o.material?.userData?.couches;
    if (!u) return;
    u.uPas.value = pas;
    if (force !== undefined) u.uForce.value = force;
  });
}

/** Boîte englobante des seules pièces du produit (sans le décor). */
export function boiteProduit(objet) {
  objet.updateMatrixWorld(true);
  const b = new THREE.Box3();
  objet.traverse((o) => {
    if (!o.isMesh || estDecor(o)) return;
    b.expandByObject(o, true);
  });
  return b;
}

function estDecor(o) {
  for (let p = o; p; p = p.parent) if (p.userData?.decor) return true;
  return false;
}

/** Pose l'objet sur y = 0 et le centre en x/z (d'après les pièces du produit). */
export function poser(objet) {
  const b = boiteProduit(objet);
  const c = b.getCenter(new THREE.Vector3());
  objet.position.x -= c.x;
  objet.position.z -= c.z;
  objet.position.y -= b.min.y;
  const g = new THREE.Group();
  g.add(objet);
  return g;
}

function maille(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

// ---------------------------------------------------------------- objets (en mm)

/**
 * Fusée tirelire, 95 × 95 × 180 mm. Corps trapu, trois ailerons dont l'emplanture épouse
 * le fuselage, tuyère-bouchon dessous, fente sur l'épaule de l'ogive.
 */
export function fusee(couleur = "#3D5AFE") {
  const g = new THREE.Group();
  const mat = pla(couleur);
  const creux = composant(sombre(couleur, 0.22), { rugosite: 0.9, nom: "creux" });
  const Y0 = 16; // dessous du corps (la tuyère occupe 0..Y0)
  const H = 180;
  const R = 36;
  // rayon du fuselage en fonction de la hauteur
  const rayon = (y) => {
    if (y <= Y0) return 24;
    if (y < Y0 + 10) {
      const t = (y - Y0) / 10;
      return 24 + (R - 24) * Math.sin((t * Math.PI) / 2);
    }
    if (y <= 112) return R;
    const t = Math.min(1, (y - 112) / (H - 112));
    return R * Math.pow(Math.max(0, 1 - t * t), 0.62);
  };
  const profil = [new THREE.Vector2(0.001, Y0)];
  for (let i = 0; i <= 56; i++) {
    const y = Y0 + ((H - Y0) * i) / 56;
    profil.push(new THREE.Vector2(Math.max(0.001, rayon(y)), y));
  }
  g.add(new THREE.Mesh(new THREE.LatheGeometry(profil, 64), mat));

  // tuyère (sert de bouchon de vidage)
  const tuyere = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(19, 0),
      new THREE.Vector2(20, 1.2),
      new THREE.Vector2(17, 8),
      new THREE.Vector2(15.5, 13),
      new THREE.Vector2(18, Y0 + 1),
      new THREE.Vector2(0.001, Y0 + 1),
    ],
    48,
  );
  g.add(new THREE.Mesh(tuyere, mat));

  // bagues décoratives en relief
  for (const y of [44, 104]) {
    const b = new THREE.Mesh(new THREE.TorusGeometry(R + 0.2, 1.6, 8, 64), mat);
    b.rotation.x = Math.PI / 2;
    b.position.y = y;
    g.add(b);
  }

  // hublot : anneau en relief + vitre en creux
  const hy = 78;
  const hublot = new THREE.Group();
  hublot.add(new THREE.Mesh(new THREE.TorusGeometry(12.5, 2.8, 10, 40), mat));
  const vitre = new THREE.Mesh(new THREE.CircleGeometry(11, 32), composant(sombre(couleur, 0.55), { rugosite: 0.35, nom: "creux" }));
  vitre.position.z = -0.6;
  hublot.add(vitre);
  hublot.position.set(0, hy, R - 0.4);
  g.add(hublot);

  // fente à pièces sur l'épaule de l'ogive, orientée selon la pente
  const yf = 150;
  const rf = rayon(yf);
  const pente = Math.atan2(rayon(yf - 1) - rayon(yf + 1), 2);
  const fente = new THREE.Mesh(new THREE.BoxGeometry(24, 3.2, 3), creux);
  fente.position.set(0, yf, rf - 0.9);
  fente.rotation.x = -pente;
  g.add(fente);

  // ailerons : l'emplanture suit le fuselage et s'y enfonce de 3 mm
  const forme = new THREE.Shape();
  const haut = 92;
  const pts = [];
  for (let y = haut; y >= Y0 + 2; y -= 4) pts.push([rayon(y) - 3, y]);
  forme.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of pts.slice(1)) forme.lineTo(x, y);
  forme.lineTo(rayon(Y0) - 3, 3);
  forme.lineTo(41, 0);
  forme.quadraticCurveTo(47.5, 0, 47.5, 6);
  forme.lineTo(47.5, 16);
  forme.quadraticCurveTo(47, 60, pts[0][0], haut);
  const geoA = new THREE.ExtrudeGeometry(forme, {
    depth: 7,
    bevelEnabled: true,
    bevelSize: 1.6,
    bevelThickness: 1.6,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geoA.translate(0, 0, -3.5);
  for (let k = 0; k < 3; k++) {
    const a = new THREE.Mesh(geoA, mat);
    a.rotation.y = (k * Math.PI * 2) / 3 + Math.PI / 2; // aucun aileron devant le hublot
    g.add(a);
  }
  return poser(g);
}

/** Veilleuse lune, 150 × 60 × 150 mm : croissant épais posé dans un socle fermé (LED dedans). */
export function lune(couleur = "#FFC93C") {
  const g = new THREE.Group();
  const mat = pla(couleur, { brillance: 0.1 });
  const s = new THREE.Shape();
  s.absarc(0, 0, 62, Math.PI * 0.35, Math.PI * 1.65, false);
  s.absarc(25, 0, 51, Math.PI * 1.45, Math.PI * 0.55, true);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 26,
    bevelEnabled: true,
    bevelSize: 5,
    bevelThickness: 5,
    bevelSegments: 3,
    curveSegments: 40,
  });
  geo.translate(0, 0, -13);
  const m = new THREE.Mesh(geo, mat);
  m.rotation.z = -0.25;
  m.position.y = 82;
  g.add(m);
  const socle = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.001, 0),
        new THREE.Vector2(56, 0),
        new THREE.Vector2(58, 2),
        new THREE.Vector2(54, 18),
        new THREE.Vector2(50, 20),
        new THREE.Vector2(0.001, 20),
      ],
      48,
    ),
    mat,
  );
  socle.scale.z = 30 / 58;
  g.add(socle);
  return poser(g);
}

/**
 * Dragon articulé, 220 × 70 × 35 mm, imprimé d'un seul bloc.
 * Grosse tête cornue, anneaux qui s'emboîtent (le tenon de chaque anneau entre dans le suivant,
 * on le voit dans l'interstice), petite crête, quatre pattes, queue effilée en pointe de flèche.
 * Une seule couleur ; les creux (yeux, narines, bouche) sont des ombres dans la matière.
 */
export function dragon(couleur = "#1FB57A") {
  const g = new THREE.Group();
  const mat = pla(couleur);
  const creux = composant(sombre(couleur, 0.22), { rugosite: 0.9, nom: "creux" });
  // colonne : de la tête (x > 0) à la queue (x < 0), en S
  const colonne = new THREE.CatmullRomCurve3([
    new THREE.Vector3(56, 0, -3),
    new THREE.Vector3(26, 0, 7),
    new THREE.Vector3(-8, 0, 5),
    new THREE.Vector3(-40, 0, -7),
    new THREE.Vector3(-78, 0, -6),
    new THREE.Vector3(-112, 0, 7),
  ]);
  const n = 13;
  const L = colonne.getLength();
  const pasSeg = L / n;
  const largeur = (t) => (t < 0.32 ? 30 : 30 * Math.pow(1 - (t - 0.32) / 0.68, 1.05) + 5);
  const hauteur = (t) => (t < 0.3 ? 22 : 22 * Math.pow(1 - (t - 0.3) / 0.7, 0.95) + 4.5);
  const orient = (tan) => Math.atan2(tan.z, -tan.x); // -x local suit la colonne vers la queue
  const anneaux = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const p = colonne.getPointAt(t);
    const tan = colonne.getTangentAt(t);
    const w = largeur(t);
    const h = hauteur(t);
    const lon = pasSeg * 0.7;
    const anneau = new THREE.Group();
    // corps de l'anneau, dos bombé
    const corps = new THREE.Mesh(new RoundedBoxGeometry(lon, h, w, 2, Math.min(h, w) * 0.34), mat);
    corps.position.y = h / 2;
    anneau.add(corps);
    // tenon vers la queue : il s'emboîte dans l'anneau suivant
    if (i < n - 1) {
      const tenon = new THREE.Mesh(new RoundedBoxGeometry(pasSeg * 0.62, h * 0.56, w * 0.5, 2, Math.min(h, w) * 0.12), mat);
      tenon.position.set(-pasSeg * 0.45, h * 0.42, 0);
      anneau.add(tenon);
      const ombre = new THREE.Mesh(new THREE.BoxGeometry(pasSeg * 0.3, h * 0.6, w * 0.54), creux);
      ombre.position.set(-pasSeg * 0.5, h * 0.4, 0);
      anneau.add(ombre);
    }
    // crête : une petite nageoire arrondie par anneau
    if (i > 0 && i < n - 2) {
      const ep = new THREE.Shape();
      ep.moveTo(lon * 0.32, 0);
      ep.quadraticCurveTo(lon * 0.05, h * 0.12, -lon * 0.12, h * 0.34);
      ep.quadraticCurveTo(-lon * 0.2, h * 0.12, -lon * 0.34, 0);
      ep.lineTo(lon * 0.32, 0);
      const geoEp = new THREE.ExtrudeGeometry(ep, { depth: 2.2, bevelEnabled: true, bevelSize: 0.6, bevelThickness: 0.6, bevelSegments: 1, curveSegments: 4 });
      geoEp.translate(0, 0, -1.1);
      const crete = new THREE.Mesh(geoEp, mat);
      crete.position.y = h - 1.2;
      anneau.add(crete);
    }
    anneau.position.copy(p);
    anneau.rotation.y = orient(tan);
    g.add(anneau);
    anneaux.push({ p, w, h, rot: anneau.rotation.y });
  }

  // pointe de la queue en flèche
  {
    const p = colonne.getPointAt(1);
    const tan = colonne.getTangentAt(1);
    const pointe = new THREE.Shape();
    pointe.moveTo(4, -2.5);
    pointe.lineTo(4, 2.5);
    pointe.lineTo(-2, 8);
    pointe.lineTo(-16, 0);
    pointe.lineTo(-2, -8);
    pointe.lineTo(4, -2.5);
    const geo = new THREE.ExtrudeGeometry(pointe, { depth: 3.2, bevelEnabled: true, bevelSize: 0.8, bevelThickness: 0.8, bevelSegments: 1 });
    geo.translate(0, 0, -1.6);
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = Math.PI / 2;
    const q = new THREE.Group();
    q.add(m);
    q.position.set(p.x, 2.4, p.z);
    q.rotation.y = orient(tan);
    g.add(q);
  }

  // pattes : paires avant (anneau 2) et arrière (anneau 5), jusqu'à ± 35 mm
  for (const i of [2, 5]) {
    const c = anneaux[i];
    for (const sz of [-1, 1]) {
      const patte = new THREE.Group();
      const cuisse = new THREE.Mesh(new RoundedBoxGeometry(10, 9, 13, 2, 3.5), mat);
      cuisse.position.set(0, 6, sz * (c.w / 2 + 4.5));
      cuisse.rotation.x = sz * 0.4;
      patte.add(cuisse);
      const pied = new THREE.Mesh(new RoundedBoxGeometry(12, 4.5, 9, 2, 1.8), mat);
      pied.position.set(3, 2.25, sz * (c.w / 2 + 10.5));
      patte.add(pied);
      for (const dz of [-3, 0, 3]) {
        const griffe = new THREE.Mesh(new THREE.ConeGeometry(1.5, 5, 5), mat);
        griffe.rotation.z = -Math.PI / 2;
        griffe.position.set(10.5, 1.6, sz * (c.w / 2 + 10.5) + dz);
        patte.add(griffe);
      }
      patte.position.copy(c.p);
      patte.rotation.y = c.rot;
      g.add(patte);
    }
  }

  // ailes : deux membranes festonnées sur les épaules, légèrement relevées
  {
    const c = anneaux[2];
    const forme = new THREE.Shape();
    const pts = [[0, 0], [-3, 24], [-8, 18], [-13, 22], [-18, 14], [-23, 16], [-25, 4], [-22, 0]];
    forme.moveTo(...pts[0]);
    for (const q of pts.slice(1)) forme.lineTo(...q);
    forme.lineTo(...pts[0]);
    const geo = new THREE.ExtrudeGeometry(forme, { depth: 1.8, bevelEnabled: true, bevelSize: 0.6, bevelThickness: 0.6, bevelSegments: 1 });
    for (const sz of [-1, 1]) {
      const aile = new THREE.Mesh(geo, mat);
      aile.rotation.x = sz > 0 ? Math.PI / 2 : -Math.PI / 2; // la membrane part vers ± z
      const relevee = new THREE.Group();
      relevee.add(aile);
      relevee.rotation.x = sz > 0 ? -0.42 : 0.42;
      relevee.position.set(6, c.h * 0.82, sz * c.w * 0.25);
      const support = new THREE.Group();
      support.add(relevee);
      support.position.copy(c.p);
      support.rotation.y = c.rot;
      g.add(support);
    }
  }

  // tête : crâne rond, museau, mâchoire, yeux et narines en creux, cornes vers l'arrière
  const p0 = colonne.getPointAt(0);
  const t0 = colonne.getTangentAt(0);
  const tete = new THREE.Group();
  const cou = new THREE.Mesh(new RoundedBoxGeometry(14, 16, 22, 2, 6), mat);
  cou.position.set(-2, 9, 0);
  tete.add(cou);
  const geoCrane = new THREE.SphereGeometry(15, 20, 14);
  geoCrane.scale(1.15, 0.86, 1.0);
  const crane = new THREE.Mesh(geoCrane, mat);
  crane.position.set(12, 14, 0);
  tete.add(crane);
  const museau = new THREE.Mesh(new RoundedBoxGeometry(24, 12, 20, 2, 5.5), mat);
  museau.position.set(31, 10.5, 0);
  tete.add(museau);
  const machoire = new THREE.Mesh(new RoundedBoxGeometry(24, 5, 17, 2, 2.2), mat);
  machoire.position.set(28, 2.5, 0);
  tete.add(machoire);
  const bouche = new THREE.Mesh(new THREE.BoxGeometry(19, 1.3, 17.6), creux);
  bouche.position.set(31, 5.2, 0);
  tete.add(bouche);
  for (const sz of [-1, 1]) {
    const oeil = new THREE.Mesh(new THREE.SphereGeometry(3.6, 12, 8), creux);
    oeil.position.set(19, 17.5, sz * 11.4);
    tete.add(oeil);
    const arcade = new THREE.Mesh(new RoundedBoxGeometry(11, 3, 6, 2, 1.3), mat);
    arcade.position.set(18.5, 22, sz * 10);
    arcade.rotation.x = sz * -0.3;
    tete.add(arcade);
    const narine = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 8), creux);
    narine.position.set(42.5, 13.5, sz * 4.5);
    tete.add(narine);
    const corne = new THREE.Mesh(new THREE.ConeGeometry(3.8, 19, 10), mat);
    corne.position.set(0, 25, sz * 8);
    corne.rotation.z = 1.15;
    corne.rotation.x = sz * -0.3;
    tete.add(corne);
    const joue = new THREE.Mesh(new THREE.ConeGeometry(3, 10, 4), mat);
    joue.position.set(2, 12, sz * 16);
    joue.rotation.z = Math.PI / 2 + 0.25;
    joue.rotation.x = sz * 0.7;
    tete.add(joue);
  }
  tete.position.set(p0.x + 2, 0, p0.z);
  tete.rotation.y = orient(t0) + 0.15; // +x local de la tête : à l'opposé de la queue
  g.add(tete);
  return poser(g);
}

/**
 * Support de téléphone pour guidon, 95 × 85 × 110 mm (PETG).
 * Berceau nervuré, deux pinces latérales à lèvre, talon bas, bras vers un collier de serrage
 * fendu (oreilles, vis et insert laiton) autour d'un guidon de 22 mm. Le tube est du décor.
 */
export function supportGuidon(couleur = "#6B737B") {
  const g = new THREE.Group();
  const mat = pla(couleur, { rugosite: 0.55 });
  const laiton = composant("#C9A24A", { metal: 1, rugosite: 0.35, nom: "laiton" });
  const acier = composant("#B8BEC4", { metal: 1, rugosite: 0.3, nom: "acier" });
  const W = 80;
  const H = 110;
  const yC = H / 2;
  // berceau
  const dos = new THREE.Mesh(new RoundedBoxGeometry(W, H, 5, 4, 2.2), mat);
  dos.position.set(0, yC, 0);
  g.add(dos);
  // nervures en losange sur la face arrière + bossage central
  for (const [x, y, w, h] of [
    [0, yC, 6, H - 14],
    [0, yC, W - 14, 6],
  ]) {
    g.add(maille(new RoundedBoxGeometry(w, h, 6, 2, 1.2), mat, x, y, -4.5));
  }
  const bossage = new THREE.Mesh(new THREE.CylinderGeometry(15, 17, 8, 32), mat);
  bossage.rotation.x = Math.PI / 2;
  bossage.position.set(0, yC, -6);
  g.add(bossage);
  // coussinets avant (zones d'appui du téléphone)
  for (const y of [yC - 28, yC + 28]) g.add(maille(new RoundedBoxGeometry(W - 22, 14, 1.6, 2, 0.7), mat, 0, y, 3));

  // pinces latérales : montant + lèvre qui revient vers l'intérieur
  for (const sx of [-1, 1]) {
    const pince = new THREE.Group();
    pince.add(maille(new RoundedBoxGeometry(7.5, 64, 22, 3, 2.5), mat, 0, 0, 9));
    const levre = new THREE.Mesh(new RoundedBoxGeometry(9, 64, 4.5, 3, 1.8), mat);
    levre.position.set(-sx * 4.5, 0, 18.5);
    pince.add(levre);
    // ressort/glissière visible : rainure de guidage
    pince.add(maille(new RoundedBoxGeometry(18, 10, 4, 2, 1.5), mat, -sx * 9, -20, -1));
    pince.add(maille(new RoundedBoxGeometry(18, 10, 4, 2, 1.5), mat, -sx * 9, 20, -1));
    pince.position.set(sx * (W / 2 + 3.5), yC + 8, 0);
    g.add(pince);
  }
  // talon bas en deux crochets
  for (const sx of [-1, 1]) {
    g.add(maille(new RoundedBoxGeometry(18, 6, 20, 3, 2.2), mat, sx * 20, 3, 8));
    g.add(maille(new RoundedBoxGeometry(18, 10, 4, 3, 1.6), mat, sx * 20, 7, 17));
  }

  // bras : du bossage au collier
  const zCol = -46;
  const bras = new THREE.Mesh(new RoundedBoxGeometry(18, 22, Math.abs(zCol) - 14, 3, 4), mat);
  bras.position.set(0, yC, (zCol + 10) / 2 - 4);
  g.add(bras);
  // rotule (orientation du berceau)
  const rotule = new THREE.Mesh(new THREE.SphereGeometry(12, 20, 14), mat);
  rotule.position.set(0, yC, -14);
  g.add(rotule);
  const ecrou = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 6, 6), mat);
  ecrou.rotation.x = Math.PI / 2;
  ecrou.position.set(0, yC, -21);
  g.add(ecrou);

  // collier de serrage fendu autour du guidon (Ø 22 mm), oreilles vers le bas
  const rIn = 11.2;
  const rOut = 18;
  const lCol = 28;
  const anneau = new THREE.Shape();
  const ouverture = 0.32; // demi-angle de la fente, vers le bas
  const a0 = -Math.PI / 2 + ouverture;
  const a1 = -Math.PI / 2 - ouverture + Math.PI * 2;
  anneau.absarc(0, 0, rOut, a0, a1, false);
  anneau.absarc(0, 0, rIn, a1, a0, true);
  const geoCol = new THREE.ExtrudeGeometry(anneau, {
    depth: lCol,
    bevelEnabled: true,
    bevelSize: 1.2,
    bevelThickness: 1.2,
    bevelSegments: 2,
    curveSegments: 28,
  });
  geoCol.translate(0, 0, -lCol / 2);
  const collier = new THREE.Mesh(geoCol, mat);
  collier.rotation.y = Math.PI / 2; // axe du tube selon x
  collier.position.set(0, yC, zCol);
  g.add(collier);
  for (const sz of [-1, 1]) {
    const oreille = new THREE.Mesh(new RoundedBoxGeometry(lCol, 15, 7, 3, 2), mat);
    oreille.position.set(0, yC - rOut - 4, zCol + sz * 7.2);
    g.add(oreille);
  }
  // vis traversante : tête hexagonale d'un côté, insert laiton de l'autre
  const vis = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 26, 16), acier);
  vis.rotation.x = Math.PI / 2;
  vis.position.set(0, yC - rOut - 5, zCol);
  g.add(vis);
  const tete = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 3.5, 6), acier);
  tete.rotation.x = Math.PI / 2;
  tete.position.set(0, yC - rOut - 5, zCol - 12.5);
  g.add(tete);
  const insert = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 3, 24), laiton);
  insert.rotation.x = Math.PI / 2;
  insert.position.set(0, yC - rOut - 5, zCol + 11.2);
  g.add(insert);

  // décor : tronçon de guidon Ø 22 mm
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 150, 32), composant("#9AA0A6", { metal: 0.9, rugosite: 0.32, nom: "decor" }));
  tube.rotation.z = Math.PI / 2;
  tube.position.set(0, yC, zCol);
  tube.userData.decor = true;
  g.add(tube);
  return poser(g);
}

/** Boîtier électronique étanche, 100 × 70 × 45 mm (ASA), joint, vis inox et presse-étoupe. */
export function boitier(couleur = "#6B737B") {
  const g = new THREE.Group();
  const mat = pla(couleur, { rugosite: 0.6 });
  const joint = composant("#2A2E33", { rugosite: 0.85, nom: "joint" });
  const inox = composant("#C3C8CD", { metal: 1, rugosite: 0.3, nom: "inox" });
  const caoutchouc = composant("#2A2E33", { rugosite: 0.7, nom: "presse-etoupe" });
  const L = 92;
  const P = 70;
  const bas = new THREE.Mesh(new RoundedBoxGeometry(L, 30, P, 5, 6), mat);
  bas.position.y = 15;
  g.add(bas);
  const j = new THREE.Mesh(new RoundedBoxGeometry(L + 0.8, 2, P + 0.8, 3, 5), joint);
  j.position.y = 31;
  g.add(j);
  const couvercle = new THREE.Mesh(new RoundedBoxGeometry(L, 11, P, 5, 5), mat);
  couvercle.position.y = 37.5;
  g.add(couvercle);
  // nervure du couvercle
  g.add(maille(new RoundedBoxGeometry(L - 24, 1.6, P - 24, 3, 3), mat, 0, 43.6, 0));
  // vis aux quatre coins, logées dans des bossages
  for (const x of [-L / 2 + 7, L / 2 - 7])
    for (const z of [-P / 2 + 7, P / 2 - 7]) {
      const puits = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 1, 24), composant(sombre(couleur, 0.3), { rugosite: 0.9, nom: "creux" }));
      puits.position.set(x, 43.1, z);
      g.add(puits);
      const v = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 1.2, 24), inox);
      v.position.set(x, 43.2, z);
      g.add(v);
      const empreinte = new THREE.Mesh(new THREE.BoxGeometry(4, 0.6, 1), composant("#3a3f44", { nom: "creux" }));
      empreinte.position.set(x, 43.8, z);
      empreinte.rotation.y = 0.6;
      g.add(empreinte);
    }
  // presse-étoupe sur le flanc droit (hors gabarit : 8 mm)
  const pe = new THREE.Group();
  const hex = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 4, 6), caoutchouc);
  hex.rotation.z = Math.PI / 2;
  hex.position.x = 2;
  pe.add(hex);
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(4, 6, 4, 24), caoutchouc);
  dome.rotation.z = -Math.PI / 2;
  dome.position.x = 6;
  pe.add(dome);
  pe.position.set(L / 2, 15, 0);
  g.add(pe);
  // pattes de fixation
  for (const sx of [-1, 1]) {
    const patte = new THREE.Mesh(new RoundedBoxGeometry(10, 3, 22, 2, 1.2), mat);
    patte.position.set(sx * (L / 2 + 1), 1.5, 0);
    g.add(patte);
  }
  return poser(g);
}

/**
 * Un clip de carénage type rivet poussoir : 20 × 20 × 25 mm.
 * Tête bombée Ø 20, pion central, tige fendue en quatre pattes qui s'évasent.
 */
function clip(mat, creux) {
  const c = new THREE.Group();
  // tête (vers le haut, y = 0 au contact, tige vers -y)
  const tete = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(9.6, 0),
      new THREE.Vector2(10, 0.6),
      new THREE.Vector2(9.4, 2.2),
      new THREE.Vector2(6, 3.1),
      new THREE.Vector2(3.2, 3.3),
      new THREE.Vector2(3.0, 2.6),
      new THREE.Vector2(0.001, 2.6),
    ],
    48,
  );
  c.add(new THREE.Mesh(tete, mat));
  // pion central (poussoir) légèrement en retrait
  const pion = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 1.2, 24), mat);
  pion.position.y = 2.9;
  c.add(pion);
  const trou = new THREE.Mesh(new THREE.CircleGeometry(1.2, 16), creux);
  trou.rotation.x = -Math.PI / 2;
  trou.position.y = 3.52;
  c.add(trou);
  // collerette sous la tête
  const col = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 1.6, 24), mat);
  col.position.y = -0.8;
  c.add(col);
  // tige fendue : 4 pattes en quart de tube, évasées vers le bas
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2 + Math.PI / 4;
    const quart = new THREE.CylinderGeometry(3.5, 3.5, 19.5, 10, 4, false, -0.62, 1.24);
    quart.translate(0, -11.35, 0);
    const p = new THREE.Mesh(quart, mat);
    const piv = new THREE.Group();
    piv.add(p);
    piv.rotation.y = a;
    const ev = new THREE.Group();
    ev.add(piv);
    // évasement : rotation autour d'un axe tangent, pivot sous la collerette
    const axe = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a));
    ev.quaternion.setFromAxisAngle(axe, -0.09);
    ev.position.y = -1.6;
    c.add(ev);
    // ergot de retenue en bas de chaque patte
    const ergot = new THREE.Mesh(new THREE.ConeGeometry(1.4, 4, 8), mat);
    ergot.rotation.x = Math.PI;
    const r = 4.9;
    ergot.position.set(Math.sin(a) * r, -16, Math.cos(a) * r);
    c.add(ergot);
  }
  // âme centrale vue entre les pattes
  const ame = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.2, 18, 12), creux);
  ame.position.y = -10.5;
  c.add(ame);
  return c;
}

/**
 * Lot de clips de carénage (aperçu de 5 sur 10) en tas : trois couchés, deux debout tête en bas.
 * Chaque clip est à l'échelle réelle (dimensions_mm décrit un clip) : userData.echelleMm = true.
 */
export function clipsCarenage(couleur = "#6B737B") {
  const g = new THREE.Group();
  const mat = pla(couleur, { rugosite: 0.55 });
  const creux = composant(sombre(couleur, 0.25), { rugosite: 0.9, nom: "creux" });
  const poses = [
    // [x, z, rotY, couché]
    [0, 0, 0.3, false],
    [26, -6, -0.6, false],
    [-27, 6, 0.9, true],
    [10, 24, -1.9, true],
    [-6, -27, 2.4, true],
  ];
  for (const [x, z, ry, couche] of poses) {
    const c = clip(mat, creux);
    const h = new THREE.Group();
    h.add(c);
    if (couche) {
      // couché sur le flanc, la tête fait cale : tige légèrement relevée
      c.rotation.z = Math.PI / 2 - 0.08;
      c.position.y = 10;
    } else {
      // debout sur sa tête, tige vers le haut
      c.rotation.x = Math.PI;
      c.position.y = 3.3;
    }
    h.rotation.y = ry;
    h.position.set(x, 0, z);
    g.add(h);
  }
  const r = poser(g);
  r.userData.echelleMm = true;
  return r;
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
    const formes = contourDepuisCanvas(k, 256);
    const geo = new THREE.ExtrudeGeometry(formes, { depth: 0.22, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 4 });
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

// Contour grossier d'un glyphe : rangées de rectangles pleins sur une grille.
function contourDepuisCanvas(k, n) {
  const d = k.getImageData(0, 0, n, n).data;
  const pas = 4;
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
  return formes.map(([x0, y0, x1, y1]) => {
    const r = new THREE.Shape();
    const X0 = x0 / n, X1 = x1 / n, Y0 = 1 - y1 / n, Y1 = 1 - y0 / n;
    r.moveTo(X0, Y0);
    r.lineTo(X1, Y0);
    r.lineTo(X1, Y1);
    r.lineTo(X0, Y1);
    r.lineTo(X0, Y0);
    return r;
  });
}

/** Fabriques par slug du catalogue (content/products/<slug>.json). Paramètre : couleur hex. */
export const CATALOGUE = {
  "dragon-articule": { nom: "Dragon articulé", fabrique: (c) => dragon(c) },
  "fusee-tirelire": { nom: "Fusée tirelire", fabrique: (c) => fusee(c) },
  "veilleuse-lune": { nom: "Veilleuse lune", fabrique: (c) => lune(c) },
  "support-telephone-guidon": { nom: "Support téléphone guidon", fabrique: (c) => supportGuidon(c) },
  "boitier-electronique-etanche": { nom: "Boîtier électronique étanche", fabrique: (c) => boitier(c) },
  "clips-carenage-x10": { nom: "Clips de carénage x10", fabrique: (c) => clipsCarenage(c) },
};

/**
 * Éclairage studio partagé par studio() et le banc de rendu des aperçus :
 * environnement doux (RoomEnvironment), lumière clé qui porte l'ombre, contre-jour optionnel.
 * `taille` : demi-largeur de la zone d'ombre en unités monde.
 */
export function eclairage(scene, renderer, { lumiere = "#ffffff", contre = null, taille = 3, cle = 2.2, env = 0.55 } = {}) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = env;
  const k = taille / 3;
  const lCle = new THREE.DirectionalLight(lumiere, cle);
  lCle.position.set(2.5 * k, 4.5 * k, 3 * k);
  lCle.castShadow = true;
  lCle.shadow.mapSize.set(2048, 2048);
  lCle.shadow.radius = 6;
  lCle.shadow.bias = -0.0004;
  lCle.shadow.normalBias = 0.01 * k;
  lCle.shadow.camera.left = lCle.shadow.camera.bottom = -taille;
  lCle.shadow.camera.right = lCle.shadow.camera.top = taille;
  lCle.shadow.camera.near = 0.01 * k;
  lCle.shadow.camera.far = 20 * k;
  scene.add(lCle);
  let lContre = null;
  if (contre) {
    lContre = new THREE.DirectionalLight(contre, 2.4);
    lContre.position.set(-3 * k, 2 * k, -3 * k);
    scene.add(lContre);
  }
  return { cle: lCle, contre: lContre };
}

/**
 * Crée une scène studio dans un élément : objet posé, lumière douce, sol qui reçoit l'ombre.
 * opts: { fond: couleur|null (transparent), sol: couleur, rotation: vitesse, impression: bool, … }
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
  eclairage(scene, renderer, { lumiere, contre });
  const ombreSol = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    sol ? new THREE.MeshStandardMaterial({ color: sol, roughness: 0.95 }) : new THREE.ShadowMaterial({ opacity: 0.22 }),
  );
  ombreSol.rotation.x = -Math.PI / 2;
  ombreSol.receiveShadow = true;
  scene.add(ombreSol);
  const taille = boiteProduit(objet).getSize(new THREE.Vector3());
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
  let glisse = null;
  const vitesse = rotation;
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
