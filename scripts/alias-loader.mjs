import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Resolve `@/` to `src/` so `node --experimental-strip-types` can import
 * the site modules that still use the Next.js path alias.
 */
function existingFile(candidates) {
  return candidates.find((candidate) => {
    try {
      return fs.statSync(candidate).isFile();
    } catch {
      return false;
    }
  });
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('@/')) {
    const base = path.join(root, 'src', specifier.slice(2));
    const hit = existingFile([base, `${base}.ts`, `${base}.tsx`, `${base}.mjs`, `${base}.js`]);
    if (!hit) throw new Error(`Cannot resolve ${specifier}`);
    return nextResolve(pathToFileURL(hit).href, context);
  }
  if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL) {
    const base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
    const hit = existingFile([`${base}.ts`, `${base}.tsx`, `${base}.mjs`, `${base}.js`]);
    if (hit) return nextResolve(pathToFileURL(hit).href, context);
  }
  return nextResolve(specifier, context);
}
