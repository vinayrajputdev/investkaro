import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// Calculator maths tests (brief D-14, E-09). Run with `npm test`.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { include: ["src/**/*.test.ts"], environment: "node" },
});
