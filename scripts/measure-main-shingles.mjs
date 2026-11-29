#!/usr/bin/env node
/**
 * 8-word shingle Jaccard of <main> text in built HTML.
 * Same method as the 2026-10-24 website audit.
 *
 *   node scripts/measure-main-shingles.mjs .next/server/app
 *
 * Parent links for town-vs-county pairs are read from single-line
 * `parent:` fields in src/lib/constants.ts.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.argv[2];
if (!root) {
  console.error('usage: node scripts/measure-main-shingles.mjs <html-root>');
  process.exit(1);
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (name.endsWith('.html')) out.push(path);
  }
  return out;
}

function mainText(html) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const body = main ? main[1] : html;
  return body
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
}

function shingles(text, n = 8) {
  const words = text.toLowerCase().match(/[a-z0-9]+(?:'[a-z]+)?/g) ?? [];
  const out = new Set();
  for (let i = 0; i <= words.length - n; i++) out.add(words.slice(i, i + n).join(' '));
  return out;
}

function jaccard(a, b) {
  let inter = 0;
  for (const item of a) if (b.has(item)) inter++;
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

function round(pair) {
  return { j: Number(pair.j.toFixed(4)), a: pair.a, b: pair.b };
}

const catalog = readFileSync(new URL('../src/lib/constants.ts', import.meta.url), 'utf8');
const parentOf = new Map();
for (const match of catalog.matchAll(/slug: '([^']+)'[^}\n]*parent: '([^']+)'/g)) {
  parentOf.set(match[1], match[2]);
}

const pages = walk(root).map((file) => {
  const route = `/${relative(root, file).replace(/\.html$/, '').replace(/\/index$/, '')}`;
  return { route, sh: shingles(mainText(readFileSync(file, 'utf8'))) };
});

const area = pages.filter((page) => /^\/service-areas\/[^/]+$/.test(page.route));
const combos = pages.filter((page) => /^\/services\/[^/]+\/[^/]+$/.test(page.route));
const byRoute = new Map(pages.map((page) => [page.route, page]));

function pairList(list) {
  const out = [];
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      out.push({ j: jaccard(list[i].sh, list[j].sh), a: list[i].route, b: list[j].route });
    }
  }
  out.sort((left, right) => right.j - left.j);
  return out;
}

const areaPairs = pairList(area);
const townCounty = [];
for (const page of combos) {
  const [, , service, city] = page.route.split('/');
  const parent = parentOf.get(city);
  if (!parent) continue;
  const other = byRoute.get(`/services/${service}/${parent}`);
  if (!other) continue;
  townCounty.push({ j: jaccard(page.sh, other.sh), a: page.route, b: other.route });
}
townCounty.sort((left, right) => right.j - left.j);

const areaTownCounty = [];
for (const page of area) {
  const city = page.route.split('/').pop();
  const parent = parentOf.get(city);
  if (!parent) continue;
  const other = byRoute.get(`/service-areas/${parent}`);
  if (!other) continue;
  areaTownCounty.push({ j: jaccard(page.sh, other.sh), a: page.route, b: other.route });
}
areaTownCounty.sort((left, right) => right.j - left.j);

function withSizes(pair) {
  const left = byRoute.get(pair.a);
  const right = byRoute.get(pair.b);
  let inter = 0;
  for (const item of left.sh) if (right.sh.has(item)) inter++;
  const union = left.sh.size + right.sh.size - inter;
  return {
    ...round(pair),
    aShingles: left.sh.size,
    bShingles: right.sh.size,
    intersection: inter,
    union,
  };
}

const areaOver = areaPairs.filter((pair) => pair.j > 0.5).map(withSizes);
const serviceOver = townCounty.filter((pair) => pair.j >= 0.4).map(withSizes);

console.log(
  JSON.stringify(
    {
      htmlFiles: pages.length,
      serviceAreaPages: area.length,
      serviceCityPages: combos.length,
      areaPairsOverHalf: areaOver.length,
      areaMax: areaPairs[0] ? round(areaPairs[0]) : null,
      areaTop20: areaPairs.slice(0, 20).map(round),
      areaOverHalf: areaOver,
      areaTownCountyTop10: areaTownCounty.slice(0, 10).map(round),
      serviceTownCountyAtOrOverPointFour: serviceOver.length,
      serviceTownCountyMax: townCounty[0] ? round(townCounty[0]) : null,
      serviceTownCountyTop10: townCounty.slice(0, 10).map(round),
      serviceTownCountyAtOrOverPointFourPairs: serviceOver,
    },
    null,
    2,
  ),
);
