import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { readFileSync } from "node:fs"
import * as path from "node:path"
import { fileURLToPath } from "node:url"
import { VitePWA, type ManifestOptions } from "vite-plugin-pwa"
import { defineConfig } from "vitest/config"

const rootDir = path.dirname(fileURLToPath(import.meta.url))
const manifest = JSON.parse(
  readFileSync(path.resolve(rootDir, "spec/manifest.webmanifest"), "utf8"),
) as Partial<ManifestOptions>

export default defineConfig({
  base: "/",
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "src"),
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      strategies: "generateSW",
      registerType: "prompt",
      injectRegister: null,
      manifest,
      includeManifestIcons: false,
      devOptions: { enabled: false },
      workbox: {
        cleanupOutdatedCaches: true,
        globPatterns: ["**/*.{js,css,html,woff2,webp,png,ico,webmanifest}"],
        globIgnores: ["**/*-master.*", "**/design/**", "**/docs/**"],
        maximumFileSizeToCacheInBytes: 2097152,
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [/^\/assets\//, /^\/api\//],
        runtimeCaching: [],
        offlineGoogleAnalytics: false,
        skipWaiting: false,
        clientsClaim: false,
        manifestTransforms: [
          (entries) => ({
            manifest: entries.map((entry) => ({
              ...entry,
              url: entry.url.startsWith("/") ? entry.url : `/${entry.url}`,
            })),
            warnings: [],
          }),
        ],
      },
    }),
  ],
  build: {
    target: ["es2022", "chrome120", "edge120", "firefox121", "safari17"],
    sourcemap: false,
    assetsInlineLimit: 0,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "react",
              test: /node_modules[\\/](react-dom|react|scheduler)[\\/]/,
              priority: 30,
            },
            {
              name: "calendar",
              test: /node_modules[\\/](react-day-picker|date-fns|@date-fns)[\\/]/,
              priority: 20,
            },
          ],
        },
      },
    },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    passWithNoTests: true,
  },
})
