import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
  build: {
    target: "es2020",
    // three.js is loaded with a dynamic import (see App.jsx), so Vite splits it into its own lazy chunk.
    chunkSizeWarningLimit: 1000,
  },
});
