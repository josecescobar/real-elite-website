import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import SmsLink from './SmsLink';
import { BUSINESS } from '@/lib/constants';
import { ESTIMATE_SMS_HREF } from '@/lib/estimate-sms';
import { trackEvent } from '@/lib/analytics';

vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn() }));

describe('SmsLink', () => {
  beforeEach(() => {
    vi.mocked(trackEvent).mockClear();
  });

  it('opens a text to the business number with the prefilled message', () => {
    render(<SmsLink location="hero" />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', ESTIMATE_SMS_HREF);
    expect(link).toHaveTextContent(BUSINESS.phone);
  });

  it('fires sms_click once, tagged with its location', async () => {
    render(<SmsLink location="sticky_mobile">Text us</SmsLink>);
    await userEvent.click(screen.getByRole('link'));
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith('sms_click', { location: 'sticky_mobile' });
  });

  it('marks itself as tracked so the site-wide listener skips it', () => {
    render(<SmsLink location="sticky_mobile" />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('data-ga-event', 'sms_click');
    expect(link).toHaveAttribute('data-ga-location', 'sticky_mobile');
  });
});

describe('every rendered text link is instrumented', () => {
  const SRC = join(process.cwd(), 'src');

  function walk(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) return walk(full);
      return full.endsWith('.tsx') && !full.includes('.test.') ? [full] : [];
    });
  }

  // The href lives in one constant, so a bare text link has to name it (or
  // spell out `sms:`) in an href.
  const offenders = walk(SRC)
    .filter((f) => !f.endsWith(join('analytics', 'SmsLink.tsx')))
    .flatMap((f) =>
      readFileSync(f, 'utf8')
        .split('\n')
        .flatMap((line, i) =>
          /href[=:].*(sms:|ESTIMATE_SMS_HREF)/.test(line)
            ? [`${relative(process.cwd(), f)}:${i + 1}`]
            : []
        )
    );

  it('routes every sms: href through SmsLink', () => {
    expect(
      offenders,
      'use <SmsLink location="..."> instead of a bare <a href={ESTIMATE_SMS_HREF}>'
    ).toEqual([]);
  });
});
