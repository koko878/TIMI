import { describe, expect, it } from "vitest";
import { rendu3DLogiciel } from "@/lib/webgl";

describe("rendu3DLogiciel", () => {
  it("reconnaît les rendus logiciels", () => {
    expect(rendu3DLogiciel("ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)")).toBe(true);
    expect(rendu3DLogiciel("llvmpipe (LLVM 15.0.7, 256 bits)")).toBe(true);
    expect(rendu3DLogiciel("Microsoft Basic Render Driver")).toBe(true);
  });
  it("laisse passer les vrais GPU", () => {
    expect(rendu3DLogiciel("ANGLE (NVIDIA, NVIDIA GeForce RTX 5090 Direct3D11 vs_5_0 ps_5_0, D3D11)")).toBe(false);
    expect(rendu3DLogiciel("Apple GPU")).toBe(false);
    expect(rendu3DLogiciel("Adreno (TM) 610")).toBe(false);
  });
});
