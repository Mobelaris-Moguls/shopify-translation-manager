import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig(({ mode }) => {
const env = loadEnv(mode, process.cwd(), "");
return {
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 3000,
    allowedHosts: ["sbs-translation.loc"],
    proxy: {
      "/api/shopify": {
        target: "https://thankyou-485.myshopify.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/shopify/, "/admin/api/2025-10/graphql.json"),
        headers: {
          "X-Shopify-Access-Token": env.VITE_SHOPIFY_ACCESS_TOKEN || "",
        },
      },
      "/api/gemini": {
        target: "https://generativelanguage.googleapis.com",
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq, req) => {
            const key = req.headers["x-gemini-key"] as string || "";
            proxyReq.removeHeader("x-gemini-key");
            proxyReq.path = `/v1beta/models/gemini-3.1-flash-lite-preview:generateContent?key=${key}`;
          });
        },
        rewrite: () => `/v1beta/models/gemini-3.1-flash-lite-preview:generateContent`,
      },
    },
  },
};
});
