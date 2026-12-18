import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  if (mode === "cloudflare") {
    if (process.env.VITE_SUPABASE_URL !== "https://udkxoenyxfkintinfdxp.supabase.co") {
      throw new Error("Configure VITE_SUPABASE_URL com o projeto Supabase independente da Lemos.");
    }
    if (!process.env.VITE_SUPABASE_PUBLISHABLE_KEY || !process.env.VITE_SUPABASE_PUBLISHABLE_KEY.startsWith("sb_publishable_")) {
      throw new Error("Configure VITE_SUPABASE_PUBLISHABLE_KEY com a chave publishable (sb_publishable_) do novo Supabase. Nunca utilize a service_role.");
    }
  }
  return ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
  optimizeDeps: {
    include: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query"],
  },
});
});
