import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const page = (name: string) => fileURLToPath(new URL(`demo/${name}.html`, import.meta.url));
// The demo takes 8550 and the tests 8551, from this package's own block of ports, 8550 to 8574.
export default defineConfig({
  root: "demo",
  base: "./",
  publicDir: false,
  server: { host: "127.0.0.1", port: Number(process.env.PORT ?? 8550), strictPort: true },
  build: { outDir: "../site", emptyOutDir: true, chunkSizeWarningLimit: 1500, rollupOptions: { input: { index: page("index"), embed: page("embed") } } },
});
