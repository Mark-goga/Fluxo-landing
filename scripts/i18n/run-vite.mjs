// Usage (from the landing root): node scripts/i18n/run-vite.mjs <module.ts> [args…]. Loads a TS module
// through Vite SSR so import.meta.env and the @site/@kit aliases work as in the Astro build.
import { createServer, loadEnv } from 'vite';
import { resolve } from 'node:path';
const root = process.cwd();
Object.assign(process.env, loadEnv('production', root, ''));
const server = await createServer({
  root,
  configFile: false,
  logLevel: 'error',
  server: { middlewareMode: true },
  appType: 'custom',
  define: Object.fromEntries(
    Object.entries(loadEnv('production', root, '')).map(([k, v]) => [
      `import.meta.env.${k}`,
      JSON.stringify(v),
    ]),
  ),
  resolve: {
    alias: { '@site': resolve(root, 'src'), '@kit': resolve(root, 'landing-kit/src') },
  },
});
try {
  await server.ssrLoadModule(resolve(process.argv[2]));
} finally {
  await server.close();
}
