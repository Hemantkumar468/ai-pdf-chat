// Import Vite's config helper and official React plugin
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Export Vite configuration with the dev server pinned to port 5173
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
