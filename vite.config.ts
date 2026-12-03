import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  base: "/surat/",
  plugins: [
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
    }),
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",

      manifest: {
        name: "SISDUR",
        short_name: "SISDUR",
        description: "Sistem Dokumen Persuratan",
        theme_color: "#0f172a",
        background_color: "#ffffff",
        display: "standalone",
        start_url: "/surat/",
        scope: "/surat/",
        icons: [
          {
            src: "letter-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "letter-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },

      filename: "manifest.webmanifest",

      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
        cleanupOutdatedCaches: true,
      },

      devOptions: {
        enabled: false,
      },
    }),
  ],
  build: {
    target: ["chrome80", "firefox99", "edge80", "safari14"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    allowedHosts: ["subscribe-clasp-entrap.ngrok-free.dev"],
    proxy: {
      "/files": {
        target: "http://localhost:3010",
        changeOrigin: true,
        rewrite: (path) => `/api/surat${path}`,
      },
    },
  },
});
