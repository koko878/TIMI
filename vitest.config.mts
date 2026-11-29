import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const racine = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      // lib/catalogue.ts importe "server-only", qui lève une erreur hors d'un composant serveur Next.
      "server-only": path.join(racine, "tests/server-only-vide.ts"),
      "@": racine,
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
