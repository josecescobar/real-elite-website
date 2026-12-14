import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

/**
 * Next 16 deprecates `<Image priority>` in favour of `preload`
 * (node_modules/next/dist/docs/app/api-reference/components/image.md).
 * The four LCP hero images preload and ask for high fetch priority.
 */
const LCP_IMAGES = [
  'src/components/home/Hero.tsx',
  'src/components/services/ServicePageTemplate.tsx',
  'src/components/blog/GuideTemplate.tsx',
  'src/components/projects/ProjectPageTemplate.tsx',
];

/** The JSX of every <Image ...> element in a file. */
function imageTags(src: string): string[] {
  return [...src.matchAll(/<Image\b(?:[^<>]|=>)*?\/>/g)].map((m) => m[0]);
}

describe('LCP hero images', () => {
  it.each(LCP_IMAGES)('%s preloads its hero with fetchPriority="high"', (file) => {
    const tags = imageTags(readFileSync(file, 'utf8'));
    const hero = tags.filter((t) => /\bpreload\b/.test(t));
    expect(hero).toHaveLength(1);
    expect(hero[0]).toContain('fetchPriority="high"');
  });
});

describe('no deprecated <Image priority>', () => {
  function walk(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) return walk(full);
      return full.endsWith('.tsx') && !full.includes('.test.') ? [full] : [];
    });
  }

  it('uses preload instead', () => {
    const offenders = walk(join(process.cwd(), 'src')).flatMap((f) =>
      imageTags(readFileSync(f, 'utf8'))
        .filter((t) => /\spriority(?:[\s=/])/.test(t))
        .map(() => relative(process.cwd(), f))
    );
    expect(offenders).toEqual([]);
  });
});
