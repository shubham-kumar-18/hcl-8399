import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const backendTarget = "http://localhost:8080";

export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === "build" ? "/app/" : "/",
  build: {
    outDir: "../backend/src/main/resources/static/app",
    emptyOutDir: true,
  },
  server: {
    proxy: {
      "/api": backendTarget,
      "/login": {
        target: backendTarget,
        changeOrigin: true,
        bypass(request) {
          if (request.method === "GET") {
            return request.url;
          }
          return undefined;
        },
      },
      "/logout": backendTarget,
    },
  },
}));
