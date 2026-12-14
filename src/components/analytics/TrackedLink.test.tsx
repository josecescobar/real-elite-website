import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import TrackedLink from './TrackedLink';
import { ANALYTICS_EVENTS } from '@/lib/analytics-events';
import { trackEvent } from '@/lib/analytics';

vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn() }));

describe('TrackedLink for email', () => {
  beforeEach(() => {
    vi.mocked(trackEvent).mockClear();
  });

  it('fires email_click tagged with its location', async () => {
    render(
      <TrackedLink
        href="mailto:someone@example.com"
        eventName={ANALYTICS_EVENTS.emailClick}
        eventParams={{ location: 'privacy' }}
      >
        Email
      </TrackedLink>
    );
    await userEvent.click(screen.getByRole('link'));
    expect(trackEvent).toHaveBeenCalledWith('email_click', { location: 'privacy' });
  });
});

describe('every rendered email link is instrumented', () => {
  /**
   * Email clicks used to be tracked three ways: the footer fired email_click,
   * /contact fires contact_method_click, and six other mailto: links fired
   * nothing. Every `href={`mailto:...`}` in a page or component must now sit
   * on a TrackedLink (or Button, which tracks mailto: itself). /contact's
   * data-driven `href: \`mailto:...\`` feeds a TrackedLink too and is not an
   * href attribute, so it is not matched here.
   */
  const ROOTS = [join(process.cwd(), 'src', 'app'), join(process.cwd(), 'src', 'components')];
  const ALLOWED_TAGS = new Set(['TrackedLink', 'Button']);

  function walk(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) return walk(full);
      return full.endsWith('.tsx') && !full.includes('.test.') ? [full] : [];
    });
  }

  const files = ROOTS.flatMap(walk);
  const MAILTO_HREF = /href=\{?\s*[`"']mailto:/g;
  // The JSX tag whose attributes contain the mailto href. Attribute values
  // never contain a bare `<`, and `>` only appears inside `=>`.
  const TAG_WITH_MAILTO = /<([A-Za-z][\w.]*)\b(?:[^<>]|=>)*?href=\{?\s*[`"']mailto:/g;

  const results = files.map((f) => {
    const src = readFileSync(f, 'utf8');
    const hrefs = src.match(MAILTO_HREF)?.length ?? 0;
    const tags = [...src.matchAll(TAG_WITH_MAILTO)].map((m) => m[1]);
    return { file: relative(process.cwd(), f), hrefs, tags };
  });

  it('actually finds the mailto links it guards', () => {
    expect(results.reduce((n, r) => n + r.hrefs, 0)).toBeGreaterThanOrEqual(7);
  });

  it('routes every mailto: href through TrackedLink or Button', () => {
    const offenders = results.flatMap((r) => {
      const bad = r.tags.filter((t) => !ALLOWED_TAGS.has(t));
      const unmatched = r.hrefs - r.tags.length;
      return [
        ...bad.map((t) => `${r.file}: <${t} href="mailto:...">`),
        ...(unmatched > 0 ? [`${r.file}: ${unmatched} mailto href(s) on an unrecognised element`] : []),
      ];
    });
    expect(
      offenders,
      'use <TrackedLink eventName={ANALYTICS_EVENTS.emailClick} eventParams={{ location }}> for mailto: links'
    ).toEqual([]);
  });

  it('uses the canonical email_click name, not a string literal', () => {
    const literal = files.filter((f) => /eventName="email_click"/.test(readFileSync(f, 'utf8')));
    expect(literal.map((f) => relative(process.cwd(), f))).toEqual([]);
  });
});
