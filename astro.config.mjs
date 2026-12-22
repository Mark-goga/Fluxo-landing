import { defineConfig } from "astro/config";
import { loadEnv } from "vite";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import mdx from "@astrojs/mdx";
import { verifyOgCovers } from "./landing-kit/src/scripts/verify-og-covers.mjs";
import rehypeLazyImages from "./landing-kit/src/lib/rehype-lazy-images.mjs";

const env = loadEnv(process.env.NODE_ENV || "production", process.cwd(), "");
const astroCommand = process.argv[2] ?? "";
const isBuildLike = astroCommand === "build" || astroCommand === "preview";

const requiredEnv = (key, placeholder) => {
  const value = env[key] ?? process.env[key];
  if (value) return value;
  if (isBuildLike) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return placeholder;
};

// On the live site vercel.json sends /go/<slug> to the backend's /l/<slug>. The dev server does the
// same when LINKS_API_URL names a backend (the stand sets it).
const linksApi = process.env.LINKS_API_URL;
const goProxy = linksApi
  ? { "/go/": { target: linksApi, changeOrigin: true, rewrite: (path) => path.replace(/^\/go\/([^/?]+)\/?/, "/l/$1") } }
  : undefined;

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  output: "static",
  site: requiredEnv("SITE_URL", "http://localhost:4321"),
  base: requiredEnv("ASTRO_BASE_PATH", "/"),
  markdown: {
    rehypePlugins: [rehypeLazyImages],
  },
  integrations: [
    mdx(),
    {
      name: "verify-og-covers",
      hooks: {
        "astro:build:done": ({ dir }) => {
          verifyOgCovers({
            outDir: fileURLToPath(dir),
            publicDir: resolve(projectRoot, "public"),
          });
        },
      },
    },
  ],
  vite: {
    server: { proxy: goProxy },
    resolve: {
      preserveSymlinks: true,
      alias: {
        "@site": resolve(projectRoot, "src"),
        "@kit": resolve(projectRoot, "landing-kit/src"),
      },
    },
  },
});
