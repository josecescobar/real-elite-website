import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
// @ts-expect-error The repository does not include @types/react-dom.
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import SuccessNextSteps from './SuccessNextSteps';
import { trackEvent } from '@/lib/analytics';

const { cal } = vi.hoisted(() => ({ cal: vi.fn() }));
vi.mock('@real-elite/cal-embed', () => ({ getCalApi: vi.fn(async () => cal) }));
vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn() }));
afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe('success next steps', () => {
  it.each([
    ['main', '/resources', 'Browse our cost & planning guides'],
    ['consultation', '/investment', 'Read the investment guide'],
    ['roof', '/blog/roof-replacement-cost-eastern-panhandle-2026', 'Read: what a roof replacement really costs here'],
  ])('preserves %s success markup with the booking flag unset', (_, guideHref, guideLabel) => {
    vi.stubEnv('NEXT_PUBLIC_BOOKING_URL', undefined);
    expect(renderToStaticMarkup(<SuccessNextSteps guideHref={guideHref} guideLabel={guideLabel} />).replace(/tel:[^"<]+/g, 'tel:…5515').replace(/Call [^<]+/g, 'Call …5515')).toMatchSnapshot();
  });

  it('keeps every existing success consumer on the shared component', () => {
    for (const path of ['shared/MultiStepEstimateForm', 'consultation/LuxuryConsultationForm', 'roof-quote/RoofQuoteTool']) {
      expect(readFileSync(`src/components/${path}.tsx`, 'utf8')).toContain('<SuccessNextSteps');
    }
  });

  it('shows booking when enabled and records one post-lead click per activation', async () => {
    vi.stubEnv('NEXT_PUBLIC_BOOKING_URL', 'https://booking.example.com/real-elite/free-estimate-visit');
    render(<SuccessNextSteps />);
    expect(trackEvent).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Book a free estimate visit' }));
    await waitFor(() => expect(cal).toHaveBeenCalledWith('modal', expect.anything()));
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith('post_lead_click', { action: 'booking' });
    expect(screen.getByRole('link', { name: /Prefer to talk now/ })).toHaveAttribute('href', expect.stringMatching(/5515$/));
  });
});
