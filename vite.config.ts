import { existsSync } from "node:fs";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The videos stay out of git, so a fresh clone has none until they are downloaded.
  define: { __HAS_VIDEOS__: existsSync("public/simulations/1.webm") },
  server: { port: 6600, strictPort: true, open: true },
});
