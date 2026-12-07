// Lets Node run the app's TypeScript server modules directly in tests:
//   node --conditions=react-server --import ./scripts/test/ts-hooks.mjs --test scripts/test/
// - "@/x" resolves to src/x (the tsconfig path alias),
// - extensionless relative imports resolve to .ts / .tsx / index.ts,
// - --conditions=react-server makes the `server-only` package a no-op, as it is on the server.
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const SRC = path.resolve(fileURLToPath(new URL("../../src", import.meta.url)));

function withTsExtension(file) {
  if (/\.[cm]?[jt]sx?$/.test(file) && existsSync(file)) return file;
  for (const candidate of [`${file}.ts`, `${file}.tsx`, path.join(file, "index.ts")]) {
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    let target = null;
    if (specifier.startsWith("@/")) {
      target = withTsExtension(path.join(SRC, specifier.slice(2)));
    } else if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
      const parent = fileURLToPath(context.parentURL);
      if (parent.startsWith(SRC) || parent.includes(`${path.sep}scripts${path.sep}`)) {
        target = withTsExtension(path.resolve(path.dirname(parent), specifier));
      }
    }
    if (target) return { url: pathToFileURL(target).href, shortCircuit: true };
    return nextResolve(specifier, context);
  },
});
