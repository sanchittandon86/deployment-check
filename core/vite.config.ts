import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import federation from '@originjs/vite-plugin-federation'
import path from "path"
import { fileURLToPath } from "url"
import { readFileSync, writeFileSync } from "fs"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const moduleJsonPath = path.resolve(__dirname, "public", "module.json")
const moduleJson = JSON.parse(readFileSync(moduleJsonPath, "utf-8")) as {
  modules: Array<{ id: string; baseUrl: string; path?: string; label?: string; icon?: string }>
}

// Federation remotes: use env in production, else module.json (local dev)
const dashboardUrl = (process.env.VITE_DASHBOARD_URL || "").trim() || undefined
const omsUrl = (process.env.VITE_OMS_URL || "").trim() || undefined
const useEnvUrls = Boolean(dashboardUrl && omsUrl)

const federationRemotes: Record<string, string> = {}
if (useEnvUrls) {
  federationRemotes["dashboard"] = `${dashboardUrl!.replace(/\/$/, "")}/assets/remoteEntry.js`
  federationRemotes["oms"] = `${omsUrl!.replace(/\/$/, "")}/assets/remoteEntry.js`
} else {
  for (const m of moduleJson.modules ?? []) {
    if (m.baseUrl && m.baseUrl.trim() !== "") {
      const base = m.baseUrl.replace(/\/$/, "")
      federationRemotes[m.id] = `${base}/assets/remoteEntry.js`
    }
  }
}

// In production build, inject module.json with env baseUrls so runtime /module.json has correct remote URLs
function moduleJsonProductionPlugin() {
  return {
    name: "module-json-production",
    writeBundle(options: { dir?: string }) {
      const outDir = options?.dir ?? path.resolve(__dirname, "dist")
      if (!useEnvUrls) return
      const modules = moduleJson.modules?.map((m) => {
        if (m.id === "dashboard" && dashboardUrl) return { ...m, baseUrl: dashboardUrl.replace(/\/$/, "") }
        if (m.id === "oms" && omsUrl) return { ...m, baseUrl: omsUrl.replace(/\/$/, "") }
        return m
      }) ?? []
      writeFileSync(
        path.join(outDir, "module.json"),
        JSON.stringify({ modules }, null, 2),
        "utf-8"
      )
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  server: { strictPort: true, port: 5173 },
  plugins: [
    moduleJsonProductionPlugin(),
    react({
      babel: {
        plugins: [['babel-plugin-react-compiler']],
      },
    }),
    tailwindcss(),
    federation({
      name: 'core',
      remotes: federationRemotes,
      // Plugin runtime supports singleton; types omit it — assert to satisfy SharedObject
      shared: {
        react: { requiredVersion: '^19.0.0', singleton: true },
        'react-dom': { requiredVersion: '^19.0.0', singleton: true },
        'react-router-dom': { singleton: true },
      } as Record<string, { requiredVersion?: string; singleton?: boolean }>,
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
