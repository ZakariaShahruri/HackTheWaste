import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    // Styles are skipped, except the tokens, which a test reads to check contrast.
    css: { include: [/tokens\.css/] },
  },
});
