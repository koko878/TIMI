import { describe, expect, it } from "vitest";
import { MeshStandardMaterial, ShaderChunk, type WebGLProgramParametersWithUniforms, type WebGLRenderer } from "three";
import { aDesCouches, appliquerCouches, definirCoupe, HAUTEUR_COUCHE_M, pasPourAffichage, SANS_COUPE } from "@/lib/couches3d";

function shaderFactice() {
  return {
    uniforms: {},
    vertexShader: ["#include <common>", "#include <worldpos_vertex>"].join("\n"),
    fragmentShader: ["#include <common>", "#include <clipping_planes_fragment>", "#include <normal_fragment_maps>"].join("\n"),
  } as unknown as WebGLProgramParametersWithUniforms;
}

describe("lib/couches3d", () => {
  it("les points d'ancrage du patch existent dans les shaders de three", () => {
    expect(ShaderChunk.meshphysical_vert).toContain("#include <worldpos_vertex>");
    expect(ShaderChunk.meshphysical_frag).toContain("#include <clipping_planes_fragment>");
    expect(ShaderChunk.meshphysical_frag).toContain("#include <normal_fragment_maps>");
  });

  it("installe le patch onBeforeCompile avec le pas demandé", () => {
    const m = new MeshStandardMaterial();
    expect(aDesCouches(m)).toBe(false);
    appliquerCouches(m, { pas: pasPourAffichage(8), force: 0.2 });
    expect(aDesCouches(m)).toBe(true);
    const s = shaderFactice();
    m.onBeforeCompile(s, {} as WebGLRenderer);
    expect(s.vertexShader).toContain("vMonde = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    expect(s.fragmentShader).toContain("if (vMonde.y > uCoupe) discard;");
    expect(s.fragmentShader).toContain("float ph = vMonde.y / uPas;");
    expect(s.uniforms.uPas.value).toBeCloseTo(HAUTEUR_COUCHE_M * 8);
    expect(s.uniforms.uForce.value).toBe(0.2);
    expect(s.uniforms.uCoupe.value).toBe(SANS_COUPE);
    expect(m.customProgramCacheKey()).toContain("timiCouches");
  });

  it("par défaut, le pas est la hauteur de couche réelle (0,2 mm)", () => {
    const m = appliquerCouches(new MeshStandardMaterial());
    const s = shaderFactice();
    m.onBeforeCompile(s, {} as WebGLRenderer);
    expect(s.uniforms.uPas.value).toBe(0.0002);
  });

  it("definirCoupe met à jour l'uniform partagé avec le shader compilé", () => {
    const m = appliquerCouches(new MeshStandardMaterial());
    const s = shaderFactice();
    m.onBeforeCompile(s, {} as WebGLRenderer);
    definirCoupe(m, 0.042);
    expect(s.uniforms.uCoupe.value).toBe(0.042);
    definirCoupe(m, Infinity);
    expect(s.uniforms.uCoupe.value).toBe(SANS_COUPE);
  });

  it("est idempotent et conserve un onBeforeCompile existant", () => {
    const m = new MeshStandardMaterial();
    let appele = 0;
    m.onBeforeCompile = () => {
      appele++;
    };
    appliquerCouches(m);
    appliquerCouches(m, { pas: 0.001 });
    const s = shaderFactice();
    m.onBeforeCompile(s, {} as WebGLRenderer);
    expect(appele).toBe(1);
    expect(s.uniforms.uPas.value).toBe(0.001);
    expect(s.fragmentShader.match(/uniform float uPas;/g)).toHaveLength(1);
  });
});
