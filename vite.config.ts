import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Relative paths, so the site works at any address, including GitHub Pages.
  base: "./",
  plugins: [react()],
  test: { include: ["src/**/*.test.ts", "tests/content/**/*.test.ts"] },
});
