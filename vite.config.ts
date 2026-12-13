import { defineConfig } from "vite";
import tailwind from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  base: "./",
  plugins: [
    tailwind(),
    VitePWA({
      includeAssets: ["logo.svg"],
      workbox: {globPatterns: ["**/*.{html,js,css,svg,png,woff2,webmanifest}"]},
      registerType: "autoUpdate",
      manifest: {
        name: "MedicinGuiden",
        short_name: "MedicinGuiden",
        lang: "sv",
        start_url: "./",
        theme_color: "#073655",
        icons: [192, 512].map((size) => ({
          src: size + ".png",
          sizes: size + "x" + size,
          type: "image/png",
        })),
      },
    }),
  ],
});
