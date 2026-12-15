import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { bingkayDevApiPlugin } from "./vite-dev-api";

export default defineConfig({
  base: "./",
  plugins: [react(), bingkayDevApiPlugin()],
  server: {
    host: "0.0.0.0",
    port: 3000,
  },
});
