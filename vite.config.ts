import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      // Force unique three instance to prevent "Multiple instances" warning
      "three": path.resolve(__dirname, "node_modules/three"),
    },
  },
  optimizeDeps: {
    include: [
      // Fix "Dynamic require of @emotion/is-prop-valid is not supported"
      '@emotion/is-prop-valid', 
      'framer-motion',
    ],
    exclude: [
      'lucide-react',
      'react-router',
    ],
  },
});
