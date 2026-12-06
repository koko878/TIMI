/**
 * Petit serveur statique pour les tests e2e : sert le dossier out/ (export Next).
 * Reproduit GitHub Pages : le site vit sous NEXT_PUBLIC_BASE_PATH (ex. /TIMI),
 * préfixe retiré avant de chercher le fichier ; dossier → index.html ; 404.html sinon.
 * Usage : node e2e/serveur.mjs  (PORT, NEXT_PUBLIC_BASE_PATH facultatifs)
 */
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");
const port = Number(process.env.PORT ?? 4320);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".glb": "model/gltf-binary",
  ".wasm": "application/wasm",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function fichier(p) {
  try {
    const s = statSync(p);
    if (s.isFile()) return p;
    if (s.isDirectory()) return fichier(path.join(p, "index.html"));
  } catch {
    /* absent */
  }
  return null;
}

function envoyer(res, statut, chemin) {
  res.writeHead(statut, {
    "Content-Type": TYPES[path.extname(chemin).toLowerCase()] ?? "application/octet-stream",
    "Cache-Control": "no-store",
  });
  createReadStream(chemin).pipe(res);
}

function introuvable(res) {
  const page = fichier(path.join(racine, "404.html"));
  if (page) return envoyer(res, 404, page);
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Introuvable");
}

createServer((req, res) => {
  let chemin;
  try {
    chemin = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
  } catch {
    return introuvable(res);
  }
  if (basePath) {
    if (chemin === basePath) {
      res.writeHead(301, { Location: `${basePath}/` }).end();
      return;
    }
    if (!chemin.startsWith(`${basePath}/`)) return introuvable(res);
    chemin = chemin.slice(basePath.length);
  }
  const cible = path.normalize(path.join(racine, chemin));
  if (cible !== racine && !cible.startsWith(racine + path.sep)) return introuvable(res);

  // Comme GitHub Pages : /a → /a/ si c'est un dossier, /a → a.html sinon.
  try {
    if (!chemin.endsWith("/") && statSync(cible).isDirectory()) {
      const q = new URL(req.url ?? "/", "http://localhost").search;
      res.writeHead(301, { Location: `${basePath}${chemin}/${q}` }).end();
      return;
    }
  } catch {
    /* absent */
  }
  const trouve = fichier(cible) ?? fichier(`${cible}.html`);
  if (!trouve) return introuvable(res);
  envoyer(res, 200, trouve);
}).listen(port, "127.0.0.1", () => {
  console.log(`out/ servi sur http://127.0.0.1:${port}${basePath}/`);
});
