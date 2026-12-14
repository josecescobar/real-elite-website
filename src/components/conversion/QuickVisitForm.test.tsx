import { describe, it, expect, vi, afterEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import QuickVisitForm from './QuickVisitForm';
import { trackEvent } from '@/lib/analytics';

const { cal } = vi.hoisted(() => ({ cal: vi.fn() }));
vi.mock('@real-elite/cal-embed', () => ({ getCalApi: vi.fn(async () => cal) }));
vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn() }));
vi.mock('@/lib/attribution', () => ({ attributionPayload: () => ({ landingPath: '/services/kitchens/potomac-md' }) }));
vi.mock('@/components/shared/TurnstileWidget', () => ({
  default: ({ onToken, resetSignal }: { onToken: (token: string) => void; resetSignal: number }) => <button type="button" onClick={() => onToken('test-token')}>Verify {resetSignal}</button>,
  turnstilePayload: (token: string) => ({ turnstileToken: token }),
}));
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.clearAllMocks(); });

function fill() {
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Test visitor' } });
  fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '202555' + '0123' } });
  fireEvent.change(screen.getByLabelText('ZIP code'), { target: { value: '20854' } });
}

describe('QuickVisitForm', () => {
  it.each([false, true])('preserves the success state and gates booking (enabled=%s)', async (enabled) => {
    vi.stubEnv('NEXT_PUBLIC_BOOKING_URL', enabled ? 'https://booking.example.com/real-elite/free-estimate-visit' : undefined);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}')));
    const { container } = render(<QuickVisitForm initialService="kitchens" />);
    fill();
    fireEvent.submit(container.querySelector('form')!);
    const status = await screen.findByRole('status');
    if (!enabled) {
      expect(status.innerHTML.replace(/tel:[^"<]+/g, 'tel:…5515')).toMatchSnapshot();
      expect(screen.queryByRole('button', { name: 'Book a free estimate visit' })).toBeNull();
    } else {
      vi.mocked(trackEvent).mockClear();
      fireEvent.click(screen.getByRole('button', { name: 'Book a free estimate visit' }));
      await waitFor(() => expect(cal).toHaveBeenCalledWith('modal', expect.anything()));
      expect(trackEvent).toHaveBeenCalledExactlyOnceWith('post_lead_click', { action: 'booking' });
    }
    expect(screen.getByRole('link', { name: 'Call Real Elite' })).toHaveAttribute('href', expect.stringMatching(/5515$/));
  });
  it('moves focus to the confirmation once the request is sent', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}')));
    const { container } = render(<QuickVisitForm initialService="kitchens" />);
    fill();
    fireEvent.submit(container.querySelector('form')!);
    const status = await screen.findByRole('status');
    await waitFor(() => expect(document.activeElement).toBe(status));
    expect(status).toHaveAttribute('tabindex', '-1');
  });

  it('submits four fields with verification, unchecked consent and attribution; counts the lead once', async () => {
    let resolve!: (value: Response) => void;
    const fetchMock = vi.fn().mockImplementation(() => new Promise<Response>((done) => { resolve = done; }));
    vi.stubGlobal('fetch', fetchMock);
    const { container } = render(<QuickVisitForm initialService="kitchens" />);
    fill();
    expect(screen.queryByLabelText(/email/i)).toBeNull();
    expect(screen.getByLabelText('Project type')).toHaveValue('kitchens');
    expect(screen.getByRole('checkbox')).not.toBeChecked();
    fireEvent.click(screen.getByText('Verify 0'));
    fireEvent.submit(container.querySelector('form')!);
    fireEvent.submit(container.querySelector('form')!);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({ form: 'quick_visit', fullName: 'Test visitor', zip: '20854', service: 'Kitchen remodeling', smsConsent: false, turnstileToken: 'test-token', landingPath: '/services/kitchens/potomac-md' });
    resolve(new Response('{}', { status: 200 }));
    await screen.findByRole('status');
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith('generate_lead', { form: 'quick_visit' });
    expect(container.textContent).toContain('The first site visit is free.');
  });

  it('allows retry after failure, resets verification and records no failed lead', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(new Response('{}', { status: 429 })).mockResolvedValueOnce(new Response('{}'));
    vi.stubGlobal('fetch', fetchMock);
    const { container } = render(<QuickVisitForm initialService="bathroom" />);
    fill();
    expect(screen.getByLabelText('Project type')).toHaveValue('bathrooms');
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.submit(container.querySelector('form')!);
    await screen.findByRole('alert');
    expect(trackEvent).not.toHaveBeenCalled();
    expect(screen.getByText('Verify 1')).toBeInTheDocument();
    fireEvent.submit(container.querySelector('form')!);
    await waitFor(() => expect(trackEvent).toHaveBeenCalledTimes(1));
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).smsConsent).toBe(true);
  });
});
