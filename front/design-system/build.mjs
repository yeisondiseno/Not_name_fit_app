// Pre-build: bundles the real src/ui source (via react-native-web) into a
// browser-consumable ESM entry that the design-sync converter then re-wraps.
// Not a reimplementation — same components, same source, real-alias resolved.
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import path from "node:path";

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(dir, "..");

await build({
  entryPoints: [path.join(dir, "entry.ts")],
  bundle: true,
  format: "esm",
  outfile: path.join(root, "dist", "index.es.js"),
  absWorkingDir: root,
  tsconfig: path.join(root, "tsconfig.json"),
  jsx: "automatic",
  alias: { "react-native": "react-native-web" },
  resolveExtensions: [".web.tsx", ".web.ts", ".web.js", ".tsx", ".ts", ".jsx", ".js", ".json"],
  // Only true peer runtimes stay external — the converter's own esbuild pass
  // resolves these without the react-native-web alias, so anything that
  // internally imports bare "react-native" (react-native-svg, expo-*) must be
  // fully bundled here instead, where the alias is applied.
  external: ["react", "react-dom", "react-native-web", "react-i18next", "i18next"],
  loader: { ".ttf": "file", ".otf": "file", ".woff": "file", ".woff2": "file" },
  // Fully-bundled deps (react-native-svg, expo-*) read process.env.NODE_ENV at
  // module-eval time; there is no Node `process` global in the browser.
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.EXPO_PUBLIC_API_URL": "undefined",
    __DEV__: "true",
    global: "window",
  },
  logLevel: "info",
});
