import type { Material, WebGLProgramParametersWithUniforms } from "three";

/**
 * Lignes de couches d'impression sur un matériau three.js (sans React).
 *
 * D'après `pla()` dans atelier/apercus/objets3d.js : des sillons horizontaux en Y monde,
 * un pas par couche, et un plan de coupe horizontal pour révéler l'objet couche par couche.
 * À l'écran, le profil est sinusoïdal et s'efface sous ~3 px (anti-moiré) ; le banc de
 * l'Atelier, qui rend à 2400 px puis réduit, garde son profil en créneau.
 * Le GLB n'embarque pas ce shader : le visualiseur l'applique au chargement.
 */

/** Hauteur de couche réelle de l'imprimante : 0,2 mm, en mètres. */
export const HAUTEUR_COUCHE_M = 0.0002;

/** Pas en mètres pour un facteur d'échelle d'affichage (1 = échelle réelle). */
export function pasPourAffichage(facteur = 1): number {
  return HAUTEUR_COUCHE_M * facteur;
}

/** Pas apparent minimal d'une strie, en pixels CSS : en dessous, les stries forment un moiré. */
export const PAS_ECRAN_MIN_PX = 4;

/**
 * Pas des stries pour un objet affiché à l'écran : `voulu` (en unités monde, l'exagération
 * choisie pour l'objet), relevé si besoin pour qu'une strie mesure au moins `minPx` pixels
 * à l'échelle d'affichage (`pxParUnite` : pixels CSS par unité monde, au centre de l'objet).
 */
export function pasPourEcran(voulu: number, pxParUnite: number, minPx = PAS_ECRAN_MIN_PX): number {
  if (!(pxParUnite > 0) || !Number.isFinite(pxParUnite)) return voulu;
  return Math.max(voulu, minPx / pxParUnite);
}

export type OptionsCouches = {
  /** Pas des lignes en mètres (unités monde). Par défaut 0,2 mm, soit l'échelle réelle. */
  pas?: number;
  /** Relief des sillons (0 = aucun). Par défaut 0,16 comme pla(). */
  force?: number;
};

type Uniforms = {
  uPas: { value: number };
  uForce: { value: number };
  uCoupe: { value: number };
};

const CLE = "timiCouches";

/** Hauteur de coupe qui laisse tout l'objet visible. */
export const SANS_COUPE = 1e6;

function uniforms(material: Material): Uniforms | undefined {
  return material.userData[CLE] as Uniforms | undefined;
}

/**
 * Installe les lignes de couches sur `material` (MeshStandardMaterial ou MeshPhysicalMaterial).
 * Idempotent : un second appel met seulement à jour `pas` et `force`.
 */
export function appliquerCouches(material: Material, opts: OptionsCouches = {}): Material {
  const { pas = HAUTEUR_COUCHE_M, force = 0.16 } = opts;
  const existants = uniforms(material);
  if (existants) {
    existants.uPas.value = pas;
    existants.uForce.value = force;
    return material;
  }
  const u: Uniforms = { uPas: { value: pas }, uForce: { value: force }, uCoupe: { value: SANS_COUPE } };
  material.userData[CLE] = u;
  const precedent = material.onBeforeCompile;
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms, renderer) => {
    precedent?.call(material, shader, renderer);
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vMonde;")
      .replace(
        "#include <worldpos_vertex>",
        "#include <worldpos_vertex>\nvMonde = (modelMatrix * vec4(transformed, 1.0)).xyz;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vMonde;\nuniform float uPas;\nuniform float uForce;\nuniform float uCoupe;",
      )
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vMonde.y > uCoupe) discard;")
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        float ph = vMonde.y / uPas;
        // Profil sinusoïdal (et non en créneau) : sans arêtes vives, une strie un peu
        // penchée ne se crénelle pas en pointillés à l'écran.
        float onde = 0.5 + 0.5 * cos(6.2831853 * ph);
        // Anti-moiré : une strie de moins de ~3 px à l'écran (pente rasante, objet lointain) s'efface.
        float net = 1.0 - smoothstep(0.3, 0.45, fwidth(ph));
        normal = normalize(normal + vec3(0.0, sin(6.2831853 * ph) * uForce * 0.7 * net, 0.0));
        diffuseColor.rgb *= mix(1.0, mix(0.84, 1.0, onde), net);`,
      );
  };
  const cle = material.customProgramCacheKey.bind(material);
  material.customProgramCacheKey = () => `${cle()}|${CLE}`;
  material.needsUpdate = true;
  return material;
}

/**
 * Plan de coupe horizontal (Y monde, en mètres) : rien n'est dessiné au-dessus de `y`.
 * Passer `SANS_COUPE` (ou Infinity) pour tout montrer. Sans effet si le patch n'est pas installé.
 */
export function definirCoupe(material: Material, y: number): void {
  const u = uniforms(material);
  if (u) u.uCoupe.value = Number.isFinite(y) ? y : SANS_COUPE;
}

/** Vrai si `appliquerCouches` a été appelé sur ce matériau. */
export function aDesCouches(material: Material): boolean {
  return uniforms(material) !== undefined;
}
