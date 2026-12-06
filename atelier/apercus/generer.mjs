#!/usr/bin/env node
// Génère les aperçus 3D procéduraux du catalogue : `npm run apercus [-- slug …]`.
//
// Pour chaque content/products/<slug>.json ayant un modèle dans objets3d.js :
//   public/products/<slug>/modele.glb        GLB à l'échelle réelle (mètres), posé sur y = 0, centré
//   public/products/<slug>/apercu.webp       image fixe 1200 px, fond transparent
//   public/products/<slug>/apercu-600.webp   image fixe 600 px
//   public/products/<slug>/apercu-<couleur>-600.webp  vignette (panier, demande, reçu) dans
//                                            chaque couleur proposée, même cadrage
// puis met à jour medias.rendus, medias.glb et medias.vignettes dans le JSON.
// `npm run apercus -- --vignettes [slug …]` ne refait que les vignettes de couleur.
//
// Ce sont des APERÇUS (modèles approximatifs), pas des rendus du fichier d'impression :
// chaque WebP porte sa provenance en XMP (dc:description) et dans un sidecar <fichier>.webp.json
// au format d'`impeccable embed-prompt`. Voir README.md.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { chromium } from "playwright";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, "../..");
const PRODUITS = path.join(RACINE, "content/products");
const PUBLIC = path.join(RACINE, "public/products");

export const PROVENANCE =
  "Aperçu procédural three.js généré par atelier/apercus/generer.mjs, pas un rendu du fichier d'impression. " +
  "Modèle approximatif : afficher « Aperçu 3D, rendu final à venir » tant que le produit n'a pas de rendu Blender.";

// Cadrage par produit (rotation de l'objet, élévation de la caméra en radians).
const CADRAGE = {
  "dragon-articule": { rotY: -1.05, elevation: 0.62 },
  "fusee-tirelire": { rotY: -0.35, elevation: 0.3 },
  "veilleuse-lune": { rotY: -0.45, elevation: 0.3 },
  "support-telephone-guidon": { rotY: -0.5, elevation: 0.42 },
  "boitier-electronique-etanche": { rotY: -0.55, elevation: 0.42 },
  "clips-carenage-x10": { rotY: -0.3, elevation: 0.62 },
};

const CIBLES = { 1200: 120 * 1024, 600: 45 * 1024 };
/** Vignette de couleur : affichée à moins de 120 px, on la veut légère. */
const CIBLE_VIGNETTE = 36 * 1024;
const GLB_MAX = 300 * 1024;

/**
 * Couleur de l'aperçu : la première couleur du produit.
 * Auto & Moto : la première couleur non noire proposée (consigne « pas trop de noir »),
 * sinon le noir, rendu éclairé (anthracite) par le banc.
 */
function couleurApercu(p, settings) {
  const table = settings.filaments[p.materiaux[0]].couleurs;
  let slug = p.couleurs[0];
  if (p.univers === "auto-moto") slug = p.couleurs.find((c) => c !== "noir") ?? p.couleurs[0];
  const c = table.find((x) => x.slug === slug);
  if (!c) throw new Error(`${p.slug} : couleur ${slug} absente de settings.json (${p.materiaux[0]})`);
  return { slug, hex: c.hex };
}

function xmp(texte) {
  const e = texte.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmp="http://ns.adobe.com/xap/1.0/">
<dc:description><rdf:Alt><rdf:li xml:lang="x-default">${e}</rdf:li></rdf:Alt></dc:description>
<xmp:CreatorTool>atelier/apercus/generer.mjs (three.js, procédural)</xmp:CreatorTool>
</rdf:Description></rdf:RDF></x:xmpmeta>
<?xpacket end="w"?>`;
}

/**
 * Couleurs des vignettes : toutes celles que le produit propose, dans chacun de ses
 * matériaux (le premier matériau qui la propose donne sa teinte). Slug → hex.
 */
function couleursVignettes(p, settings) {
  const res = new Map();
  for (const m of p.materiaux) {
    for (const c of settings.filaments[m].couleurs) {
      if (p.couleurs.includes(c.slug) && !res.has(c.slug)) res.set(c.slug, c.hex);
    }
  }
  return res;
}

/** Encode en WebP avec alpha en baissant la qualité jusqu'à passer sous la cible. */
async function webp(png, cote, provenance, cible = CIBLES[cote]) {
  const base = await sharp(png).resize(cote, cote, { kernel: "lanczos3" }).png().toBuffer();
  let q = 86;
  let out;
  for (;;) {
    out = await sharp(base)
      .webp({ quality: q, alphaQuality: 90, effort: 6, smartSubsample: true })
      .withXmp(xmp(provenance))
      .toBuffer();
    if (out.length <= cible || q <= 40) break;
    q -= 6;
  }
  return { out, q };
}

function serveur() {
  const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript" };
  const permis = [path.join(RACINE, "atelier/apercus"), path.join(RACINE, "node_modules/three")];
  const srv = http.createServer((q, r) => {
    let url = decodeURIComponent(q.url.split("?")[0]);
    if (url === "/" || url.startsWith("/rendu") || url === "/objets3d.js") url = "/atelier/apercus" + (url === "/" ? "/rendu.html" : url);
    const f = path.normalize(path.join(RACINE, url));
    if (!permis.some((d) => f.startsWith(d + path.sep))) {
      r.writeHead(403);
      return r.end();
    }
    fs.readFile(f, (e, d) => {
      if (e) {
        r.writeHead(404);
        return r.end();
      }
      r.writeHead(200, { "content-type": types[path.extname(f)] ?? "application/octet-stream" });
      r.end(d);
    });
  });
  return new Promise((ok) => srv.listen(0, "127.0.0.1", () => ok(srv)));
}

async function principal() {
  const demandes = process.argv.slice(2).filter((a) => !a.startsWith("-"));
  const vignettesSeules = process.argv.includes("--vignettes");
  const settings = JSON.parse(fs.readFileSync(path.join(RACINE, "content/settings.json"), "utf8"));
  const fichiers = fs.readdirSync(PRODUITS).filter((f) => f.endsWith(".json")).sort();
  const srv = await serveur();
  const nav = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const page = await nav.newPage({ viewport: { width: 800, height: 800 } });
  page.on("pageerror", (e) => console.error("erreur de page :", e.message));
  page.on("console", (m) => m.type() === "error" && console.error("console :", m.text()));
  await page.goto(`http://127.0.0.1:${srv.address().port}/atelier/apercus/rendu.html`);
  await page.waitForFunction(() => window.pret === true, null, { timeout: 30000 });

  let erreurs = 0;
  for (const f of fichiers) {
    const cheminJson = path.join(PRODUITS, f);
    const p = JSON.parse(fs.readFileSync(cheminJson, "utf8"));
    if (demandes.length && !demandes.includes(p.slug)) continue;
    if (!CADRAGE[p.slug]) {
      console.warn(`- ${p.slug} : pas de modèle procédural, ignoré`);
      continue;
    }
    const t0 = Date.now();
    const dossier = path.join(PUBLIC, p.slug);
    fs.mkdirSync(dossier, { recursive: true });
    const provenance = JSON.stringify({ prompt: PROVENANCE, createdAt: new Date().toISOString() }, null, 2) + "\n";
    const ko = (n) => `${(n / 1024).toFixed(0)} Ko`;

    if (!vignettesSeules) {
      const couleur = couleurApercu(p, settings);
      const r = await page.evaluate((o) => window.rendre(o), { slug: p.slug, couleur: couleur.hex, dims: p.dimensions_mm, ...CADRAGE[p.slug] });
      const glb = Buffer.from(r.glb, "base64");
      fs.writeFileSync(path.join(dossier, "modele.glb"), glb);
      const png = Buffer.from(r.png.split(",")[1], "base64");
      const grand = await webp(png, 1200, PROVENANCE);
      const petit = await webp(png, 600, PROVENANCE);
      for (const [nom, img] of [["apercu.webp", grand.out], ["apercu-600.webp", petit.out]]) {
        fs.writeFileSync(path.join(dossier, nom), img);
        // Provenance lisible par `impeccable embed-prompt --read/--scan` (sidecar pour le WebP).
        fs.writeFileSync(path.join(dossier, `${nom}.json`), provenance);
      }
      if (process.env.APERCUS_PNG) fs.writeFileSync(path.join(process.env.APERCUS_PNG, `${p.slug}.png`), png);
      p.medias.rendus = ["apercu.webp", "apercu-600.webp"];
      p.medias.glb = "modele.glb";
      const alerte = [
        glb.length > GLB_MAX && "GLB > 300 Ko",
        grand.out.length > CIBLES[1200] && "apercu.webp > 120 Ko",
        petit.out.length > CIBLES[600] && "apercu-600.webp > 45 Ko",
      ].filter(Boolean);
      erreurs += alerte.length;
      console.log(
        `✓ ${p.slug} (${couleur.slug} ${couleur.hex}) : glb ${ko(glb.length)}, 1200 ${ko(grand.out.length)} q${grand.q}, ` +
          `600 ${ko(petit.out.length)} q${petit.q}, ${r.taille_mm.join(" × ")} mm` +
          (alerte.length ? `  ⚠ ${alerte.join(", ")}` : ""),
      );
    }

    // Vignettes : l'objet dans chaque couleur proposée (règle 2 : la vignette du panier
    // montre la couleur choisie). Même cadrage que l'aperçu, rendu plus petit.
    const vignettes = {};
    const tailles = [];
    for (const [slugCouleur, hex] of couleursVignettes(p, settings)) {
      const r = await page.evaluate((o) => window.rendre(o), {
        slug: p.slug,
        couleur: hex,
        dims: p.dimensions_mm,
        px: 1200,
        avecGlb: false,
        ...CADRAGE[p.slug],
      });
      const png = Buffer.from(r.png.split(",")[1], "base64");
      const v = await webp(png, 600, PROVENANCE, CIBLE_VIGNETTE);
      const nom = `apercu-${slugCouleur}-600.webp`;
      fs.writeFileSync(path.join(dossier, nom), v.out);
      fs.writeFileSync(path.join(dossier, `${nom}.json`), provenance);
      vignettes[slugCouleur] = nom;
      tailles.push(`${slugCouleur} ${ko(v.out.length)}`);
      if (v.out.length > CIBLE_VIGNETTE) {
        erreurs++;
        console.warn(`  ⚠ ${nom} > ${ko(CIBLE_VIGNETTE)}`);
      }
    }
    p.medias.vignettes = vignettes;
    fs.writeFileSync(cheminJson, JSON.stringify(p, null, 2) + "\n");
    console.log(`✓ ${p.slug} vignettes : ${tailles.join(", ")} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  }
  await nav.close();
  srv.close();
  if (erreurs) process.exitCode = 1;
}

principal().catch((e) => {
  console.error(e);
  process.exit(1);
});
