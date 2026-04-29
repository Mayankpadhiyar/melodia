import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react") || id.includes("react-router-dom")) return "vendor";
          if (id.includes("@reduxjs") || id.includes("react-redux")) return "redux";
          if (id.includes("framer-motion")) return "motion";
        },
      },
    },
  },
  resolve: {
    alias: { "@": "/src" },
  },
});
