import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

// Plain static SPA. Vercel serves /dist and vercel.json sends every path to index.html,
// so TanStack Router can handle /demo/... links on refresh.
export default defineConfig({
  plugins: [tailwindcss(), react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 900,
  },
  server: { port: 5173, host: true },
});
