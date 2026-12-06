/**
 * La 3D peut-elle se lancer d'elle-même sur cet appareil ?
 *
 * Non si WebGL est absent, si le visiteur a demandé l'économie de données,
 * ou si le rendu est logiciel (SwiftShader, llvmpipe…) : sur ces appareils,
 * une scène 3D bloque la page. L'image fixe reste affichée et la 3D se lance
 * seulement à la demande (bouton « Faire tourner en 3D »).
 */
let memo: boolean | null = null;

export function rendu3DLogiciel(nomRendu: string): boolean {
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(nomRendu);
}

export function peutLancerLa3D(): boolean {
  if (memo !== null) return memo;
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return (memo = false);
  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl2") ?? canvas.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return (memo = false);
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const nom = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return (memo = !rendu3DLogiciel(nom));
  } catch {
    return (memo = false);
  }
}
