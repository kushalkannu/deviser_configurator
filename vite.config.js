import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development, API calls go to the admin/API server on port 4000
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:4000",
      "/uploads": "http://localhost:4000",
    },
  },
});
