import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import Reveal from './Reveal';

const css = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8');

describe('Reveal', () => {
  it('renders children in the server HTML (visible with no JS / no IntersectionObserver)', () => {
    const html = render(<Reveal><p>Hello</p></Reveal>).container.innerHTML;
    expect(html).toContain('<p>Hello</p>');
    expect(html).toContain('class="reveal"');
    // No inline hiding: content must never depend on hydration to appear.
    expect(html).not.toMatch(/opacity|visibility|hidden|display:\s*none/i);
  });

  it('supports as, className and a clamped stagger index', () => {
    const { container } = render(<ul><Reveal as="li" className="x" index={99}>a</Reveal></ul>);
    const li = container.querySelector('li')!;
    expect(li.className).toBe('reveal x');
    expect(li.getAttribute('style')).toContain('--reveal-i: 6');
  });

  it('only animates under @supports(animation-timeline) and is disabled for reduced motion', () => {
    const supports = css.match(/@supports \(animation-timeline: view\(\)\) \{[\s\S]*?\n\}/)?.[0] ?? '';
    expect(supports).toContain('.reveal');
    // The base .reveal rule outside @supports must not hide anything.
    expect(css.replace(supports, '')).not.toMatch(/\.reveal\s*\{[^}]*opacity:\s*0/);
    const rm = css.match(/@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\n\}/)?.[0] ?? '';
    expect(rm).toMatch(/\.reveal\s*\{\s*animation:\s*none/);
    // Hover lift is opt-in for motion-OK pointer devices only.
    expect(css).toMatch(/@media \(hover: hover\) and \(prefers-reduced-motion: no-preference\)\s*\{\s*\.card-lift/);
  });
});
