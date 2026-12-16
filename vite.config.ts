import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Force ALL packages to use the single project-level copy of React.
    // Prevents any dependency from pulling in a second React instance.
    dedupe: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "scheduler",
    ],
    alias: {
      "@": path.resolve(__dirname, "./src"),
      // NOTE: Do NOT alias "react" or "react-dom" here.
      // React 18.2 is a CJS module; explicit aliases break Vite's CJS→ESM interop,
      // causing "does not provide an export named 'default'" errors.
      // Use resolve.dedupe + pnpm.overrides instead for single-instance enforcement.
    },
  },
  optimizeDeps: {
    // Pre-bundle these so Vite never attempts a nested resolution
    include: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "scheduler",
      "@emotion/is-prop-valid",
      "framer-motion",
    ],
    // NEVER add `exclude` here — it caused white-screen in the past
  },
  build: {
    // Enable code-splitting for lazy-loaded routes
    rollupOptions: {
      output: {
        manualChunks: undefined, // Let Vite/Rollup auto-split based on dynamic imports
      },
    },
  },
});
