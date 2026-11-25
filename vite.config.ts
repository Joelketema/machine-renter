import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5175,
  },
  // sockjs-client reads Node's "global"; the dev server pre-bundles it as-is, so map it to globalThis.
  optimizeDeps: {
    esbuildOptions: { define: { global: "globalThis" } },
  },
});
