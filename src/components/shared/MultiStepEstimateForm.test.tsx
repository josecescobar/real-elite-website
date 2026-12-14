import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MultiStepEstimateForm from './MultiStepEstimateForm';
import { SMS_CONSENT_TEXT_VERSION } from '@/lib/sms-consent';
import { trackEstimateStep } from '@/lib/analytics';
import { CONTRACTOR_LICENSES } from '@/lib/claims';

vi.mock('lucide-react', () => ({
  ArrowLeft: () => <span data-testid="arrow-left">←</span>,
  ArrowRight: () => <span data-testid="arrow-right">→</span>,
  Check: () => <span data-testid="check">✓</span>,
  BookOpen: () => <span data-testid="book-open">📖</span>,
  Phone: () => <span data-testid="phone">📞</span>,
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
  trackEstimateStep: vi.fn(),
  trackLead: vi.fn(),
}));

vi.mock('@/lib/constants', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/constants')>();
  return {
    BUSINESS: {
      phone: '(681) 534-5515',
      phoneRaw: '+16815345515',
      social: { google: actual.BUSINESS.social.google },
    },
    SOCIAL_PROOF: actual.SOCIAL_PROOF,
  };
});

const fillStep1 = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.selectOptions(screen.getByLabelText(/service/i), 'roofing');
  fireEvent.change(screen.getByLabelText(/zip/i), { target: { value: '25401' } });
};

const advancePastStep1 = async (user: ReturnType<typeof userEvent.setup>) => {
  await fillStep1(user);
  await user.click(screen.getByRole('button', { name: /continue/i }));
};

const fillStep2 = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: /single-family/i }));
  await user.selectOptions(screen.getByLabelText(/timeline/i), 'asap');
};

const advancePastStep2 = async (user: ReturnType<typeof userEvent.setup>) => {
  await fillStep2(user);
  await user.click(screen.getByRole('button', { name: /continue/i }));
};

const fillStep3 = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText(/full name/i), 'John Smith');
  await user.type(screen.getByLabelText(/phone/i), '3045550123');
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'john@example.com' } });
};

describe('MultiStepEstimateForm', () => {
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    user = userEvent.setup();
    vi.restoreAllMocks();
    vi.stubGlobal('fetch', vi.fn());
    delete process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  });

  describe('step 1 - service & ZIP', () => {
    it('renders step 1 by default', () => {
      render(<MultiStepEstimateForm />);
      expect(screen.getByText(/what can we build/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/service/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/zip/i)).toBeInTheDocument();
      expect(screen.getByText('Step 1 of 3')).toBeInTheDocument();
    });

    it('shows service options in dropdown', () => {
      render(<MultiStepEstimateForm />);
      expect(screen.getByRole('option', { name: /roofing/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /kitchen remodel/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /decks/i })).toBeInTheDocument();
    });

    it('pre-selects service when initialService is passed', () => {
      render(<MultiStepEstimateForm initialService="roofing" />);
      expect((screen.getByLabelText(/service/i) as HTMLSelectElement).value).toBe('roofing');
    });

    it('shows error when service is not selected', async () => {
      render(<MultiStepEstimateForm />);
      await user.click(screen.getByRole('button', { name: /continue/i }));
      expect(document.getElementById('service-error')).toHaveTextContent(/pick the service/i);
    });

    it('moves focus to the first invalid field when step 1 is empty', async () => {
      render(<MultiStepEstimateForm />);
      await user.click(screen.getByRole('button', { name: /continue/i }));
      expect(document.activeElement).toBe(document.getElementById('service'));
    });

    it('moves focus to ZIP when only ZIP is invalid', async () => {
      render(<MultiStepEstimateForm />);
      await user.selectOptions(screen.getByLabelText(/service/i), 'roofing');
      await user.click(screen.getByRole('button', { name: /continue/i }));
      expect(document.activeElement).toBe(document.getElementById('zip'));
    });

    it('shows error when ZIP is empty', async () => {
      render(<MultiStepEstimateForm />);
      await user.selectOptions(screen.getByLabelText(/service/i), 'roofing');
      await user.click(screen.getByRole('button', { name: /continue/i }));
      expect(screen.getByText(/zip code is required/i)).toBeInTheDocument();
    });

    it('shows error for invalid ZIP format', async () => {
      render(<MultiStepEstimateForm />);
      await user.selectOptions(screen.getByLabelText(/service/i), 'roofing');
      fireEvent.change(screen.getByLabelText(/zip/i), { target: { value: '123' } });
      await user.click(screen.getByRole('button', { name: /continue/i }));
      expect(screen.getByText(/enter a valid zip/i)).toBeInTheDocument();
    });

    it('accepts ZIP+4 format', async () => {
      render(<MultiStepEstimateForm />);
      await user.selectOptions(screen.getByLabelText(/service/i), 'roofing');
      fireEvent.change(screen.getByLabelText(/zip/i), { target: { value: '25401-1234' } });
      await user.click(screen.getByRole('button', { name: /continue/i }));
      expect(screen.queryByText(/enter a valid zip/i)).not.toBeInTheDocument();
      expect(screen.getByText(/a few project details/i)).toBeInTheDocument();
    });

    it('advances to step 2 when valid', async () => {
      render(<MultiStepEstimateForm />);
      await advancePastStep1(user);
      expect(screen.getByText(/a few project details/i)).toBeInTheDocument();
      expect(screen.getByText('Step 2 of 3')).toBeInTheDocument();
    });

    it('clears error when user corrects the field', async () => {
      render(<MultiStepEstimateForm />);
      await user.click(screen.getByRole('button', { name: /continue/i }));
      expect(document.getElementById('service-error')).toHaveTextContent(/pick the service/i);

      await user.selectOptions(screen.getByLabelText(/service/i), 'roofing');
      expect(document.getElementById('service-error')).not.toBeInTheDocument();
    });

    it('does not show Back button on step 1', () => {
      render(<MultiStepEstimateForm />);
      expect(screen.queryByRole('button', { name: /back/i })).not.toBeInTheDocument();
    });
  });

  describe('step 2 - project details', () => {
    it('renders property type, timeline, budget, and scope fields', async () => {
      render(<MultiStepEstimateForm />);
      await advancePastStep1(user);

      expect(screen.getByRole('button', { name: /single-family/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /townhouse/i })).toBeInTheDocument();
      expect(screen.getByLabelText(/timeline/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/budget range/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/tell us about the project/i)).toBeInTheDocument();
    });

    it('shows error when property type is not selected', async () => {
      render(<MultiStepEstimateForm />);
      await advancePastStep1(user);
      await user.click(screen.getByRole('button', { name: /continue/i }));
      expect(screen.getByText(/pick a property type/i)).toBeInTheDocument();
    });

    it('groups the property-type buttons under an accessible name', async () => {
      render(<MultiStepEstimateForm />);
      await advancePastStep1(user);
      const group = screen.getByRole('group', { name: 'Property type' });
      expect(group).not.toHaveAttribute('aria-describedby');
      expect(within(group).getByRole('button', { name: /single-family/i })).toBeInTheDocument();
    });

    it('ties the property-type error to the group and focuses its first option', async () => {
      render(<MultiStepEstimateForm />);
      await advancePastStep1(user);
      await user.click(screen.getByRole('button', { name: /continue/i }));
      const group = screen.getByRole('group', { name: 'Property type' });
      expect(group).toHaveAttribute('aria-describedby', 'propertyType-error');
      expect(document.activeElement).toBe(within(group).getAllByRole('button')[0]);
    });

    it('shows error when timeline is not selected', async () => {
      render(<MultiStepEstimateForm />);
      await advancePastStep1(user);
      await user.click(screen.getByRole('button', { name: /single-family/i }));
      await user.click(screen.getByRole('button', { name: /continue/i }));
      expect(screen.getByText(/roughly when/i)).toBeInTheDocument();
    });

    it('highlights the selected property type button', async () => {
      render(<MultiStepEstimateForm />);
      await advancePastStep1(user);

      const btn = screen.getByRole('button', { name: /single-family/i });
      expect(btn).toHaveAttribute('aria-pressed', 'false');

      await user.click(btn);
      expect(btn).toHaveAttribute('aria-pressed', 'true');
    });

    it('does not require budget or scope', async () => {
      render(<MultiStepEstimateForm />);
      await advancePastStep1(user);
      await fillStep2(user);
      await user.click(screen.getByRole('button', { name: /continue/i }));
      expect(screen.getByText(/where do we send/i)).toBeInTheDocument();
    });

    it('shows Back button and navigates back to step 1', async () => {
      render(<MultiStepEstimateForm />);
      await advancePastStep1(user);

      await user.click(screen.getByRole('button', { name: /back/i }));
      expect(screen.getByText(/what can we build/i)).toBeInTheDocument();
    });

    it('advances to step 3 when valid', async () => {
      render(<MultiStepEstimateForm />);
      await advancePastStep1(user);
      await advancePastStep2(user);
      expect(screen.getByText(/where do we send/i)).toBeInTheDocument();
      expect(screen.getByText('Step 3 of 3')).toBeInTheDocument();
    });
  });

  describe('step 3 - contact info & submission', () => {
    const goToStep3 = async () => {
      render(<MultiStepEstimateForm />);
      await advancePastStep1(user);
      await advancePastStep2(user);
    };

    it('renders name, phone, and email fields', async () => {
      await goToStep3();
      expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/phone/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    });

    it('shows submit button instead of continue', async () => {
      await goToStep3();
      expect(screen.getByRole('button', { name: /get my free estimate/i })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /continue/i })).not.toBeInTheDocument();
    });

    it('shows the verified Google rating and license summary above the privacy notice, with no JSON-LD', async () => {
      await goToStep3();
      const rating = document.querySelector('[data-google-rating]');
      expect(rating).not.toBeNull();
      // No outbound new-tab link at the submit step: the tab switch would
      // fire the form's abandon event.
      expect(rating!.querySelector('a')).toBeNull();
      expect(screen.getByText(CONTRACTOR_LICENSES.summary)).toBeInTheDocument();
      const form = screen.getByRole('button', { name: /get my free estimate/i }).closest('form')!;
      expect(form.querySelector('script[type="application/ld+json"]')).toBeNull();
      expect(document.querySelector('script[type="application/ld+json"]')).toBeNull();
    });

    it('keeps the trust line off steps 1 and 2', async () => {
      render(<MultiStepEstimateForm />);
      expect(screen.queryByText(CONTRACTOR_LICENSES.summary)).toBeNull();
      await advancePastStep1(user);
      expect(screen.queryByText(CONTRACTOR_LICENSES.summary)).toBeNull();
      expect(document.querySelector('[data-google-rating]')).toBeNull();
    });

    it('shows error when name is empty', async () => {
      await goToStep3();
      fireEvent.submit(screen.getByRole('button', { name: /get my free estimate/i }).closest('form')!);
      expect(screen.getByText(/name is required/i)).toBeInTheDocument();
    });

    it('moves focus to the first invalid contact field on submit', async () => {
      await goToStep3();
      await user.type(screen.getByLabelText(/full name/i), 'John Smith');
      fireEvent.submit(screen.getByRole('button', { name: /get my free estimate/i }).closest('form')!);
      expect(document.activeElement).toBe(document.getElementById('phone'));
    });

    it('shows error when phone is empty', async () => {
      await goToStep3();
      fireEvent.submit(screen.getByRole('button', { name: /get my free estimate/i }).closest('form')!);
      expect(screen.getByText(/phone is required/i)).toBeInTheDocument();
    });

    it('shows error for invalid phone', async () => {
      await goToStep3();
      await user.type(screen.getByLabelText(/full name/i), 'John');
      await user.type(screen.getByLabelText(/phone/i), '123');
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'john@example.com' } });
      fireEvent.submit(screen.getByRole('button', { name: /get my free estimate/i }).closest('form')!);
      expect(screen.getByText(/enter a valid phone/i)).toBeInTheDocument();
    });

    it('shows error when email is empty', async () => {
      await goToStep3();
      fireEvent.submit(screen.getByRole('button', { name: /get my free estimate/i }).closest('form')!);
      expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    });

    it('shows error for invalid email', async () => {
      await goToStep3();
      await user.type(screen.getByLabelText(/full name/i), 'John');
      await user.type(screen.getByLabelText(/phone/i), '3045550123');
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'notanemail' } });
      fireEvent.submit(screen.getByRole('button', { name: /get my free estimate/i }).closest('form')!);
      expect(screen.getByText(/enter a valid email/i)).toBeInTheDocument();
    });

    it('submits successfully and shows confirmation', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));
      await goToStep3();
      await fillStep3(user);

      fireEvent.submit(screen.getByRole('button', { name: /get my free estimate/i }).closest('form')!);

      await waitFor(() => {
        expect(screen.getByRole('status')).toHaveTextContent(/request received/i);
        expect(screen.getByRole('status')).toHaveFocus();
      });
    });

    it('links the contact disclosure to the privacy policy', async () => {
      await goToStep3();
      const links = screen.getAllByRole('link', { name: /privacy policy/i });
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) {
        expect(link).toHaveAttribute('href', '/privacy');
      }
    });

    it('shows an unchecked optional text consent box under the phone field', async () => {
      await goToStep3();
      const box = screen.getByRole('checkbox', {
        name: /yes, real elite contracting may text me at the number above/i,
      });
      expect(box).not.toBeChecked();
      expect(box).not.toBeRequired();
      expect(screen.getByRole('link', { name: 'SMS Terms' })).toHaveAttribute('href', '/sms-terms');
      expect(screen.getAllByRole('link', { name: 'Privacy Policy' }).some(
        (link) => link.getAttribute('href') === '/privacy'
      )).toBe(true);
    });

    it('shows "Sending…" while submitting', async () => {
      let resolveReq: (v: Response) => void;
      vi.mocked(fetch).mockReturnValueOnce(new Promise((r) => { resolveReq = r; }));
      await goToStep3();
      await fillStep3(user);

      fireEvent.submit(screen.getByRole('button', { name: /get my free estimate/i }).closest('form')!);

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /sending/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /sending/i })).toBeDisabled();
      });

      resolveReq!(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    });

    it('shows error message on API failure', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({ error: 'Server error' }), { status: 500 }));
      await goToStep3();
      await fillStep3(user);

      fireEvent.submit(screen.getByRole('button', { name: /get my free estimate/i }).closest('form')!);

      await waitFor(() => {
        expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
      });
    });

    it('shows error message on network failure', async () => {
      vi.mocked(fetch).mockRejectedValueOnce(new Error('Network error'));
      await goToStep3();
      await fillStep3(user);

      fireEvent.submit(screen.getByRole('button', { name: /get my free estimate/i }).closest('form')!);

      await waitFor(() => {
        expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
      });
    });

    it('sends correct payload to API', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));
      await goToStep3();
      await fillStep3(user);

      fireEvent.submit(screen.getByRole('button', { name: /get my free estimate/i }).closest('form')!);

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledWith('/api/estimate', expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        }));
        const body = JSON.parse((fetch as ReturnType<typeof vi.fn>).mock.calls[0][1].body);
        expect(body.fullName).toBe('John Smith');
        expect(body.phone).toBe('3045550123');
        expect(body.email).toBe('john@example.com');
        expect(body.smsConsent).toBe(false);
        expect(body.smsConsentTextVersion).toBe(SMS_CONSENT_TEXT_VERSION);
        expect(body.pageUrl).toBe(window.location.href);
        expect(body.service).toBe('Roofing');
        expect(body.zip).toBe('25401');
        expect(body.propertyType).toBe('Single-family home');
        expect(body.timeline).toBe('ASAP / Within a month');
      });
    });

    it('sends consent=true only after the visitor checks the box', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));
      await goToStep3();
      await fillStep3(user);
      await user.click(
        screen.getByRole('checkbox', {
          name: /yes, real elite contracting may text me at the number above/i,
        })
      );

      fireEvent.submit(screen.getByRole('button', { name: /get my free estimate/i }).closest('form')!);

      await waitFor(() => {
        const body = JSON.parse((fetch as ReturnType<typeof vi.fn>).mock.calls[0][1].body);
        expect(body.smsConsent).toBe(true);
        expect(body.smsConsentTextVersion).toBe(SMS_CONSENT_TEXT_VERSION);
      });
    });
  });

  describe('progress bar', () => {
    it('shows correct progress for each step', async () => {
      render(<MultiStepEstimateForm />);
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');

      await advancePastStep1(user);
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2');

      await advancePastStep2(user);
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '3');
    });
  });

  describe('funnel analytics', () => {
    // The outer beforeEach uses restoreAllMocks, which does not clear call
    // history on a vi.fn() from a module factory — so these counts would
    // accumulate across the whole file without this.
    beforeEach(() => {
      vi.mocked(trackEstimateStep).mockClear();
    });

    const calls = (action: string) =>
      vi.mocked(trackEstimateStep).mock.calls.filter((c) => c[0] === action);

    /**
     * `view` fires on mount, and this form renders on the homepage, /contact,
     * /paving, /storm-damage and every service+city page — so it counts form
     * impressions, not intent. A page load alone must not look like a start.
     */
    it('fires view but not start on mount', () => {
      render(<MultiStepEstimateForm />);
      expect(calls('view')).toHaveLength(1);
      expect(calls('start')).toHaveLength(0);
    });

    it('fires start on the first field interaction', async () => {
      render(<MultiStepEstimateForm />);
      await user.selectOptions(screen.getByLabelText(/service/i), 'roofing');
      expect(calls('start')).toHaveLength(1);
    });

    it('fires start only once no matter how many fields change', async () => {
      render(<MultiStepEstimateForm />);
      await fillStep1(user);
      await user.click(screen.getByRole('button', { name: /continue/i }));
      await fillStep2(user);
      expect(calls('start')).toHaveLength(1);
    });

    it('loads Turnstile only on the contact step, and only when the site key is set', async () => {
      const first = render(<MultiStepEstimateForm />);
      await advancePastStep1(user);
      await advancePastStep2(user);
      expect(screen.queryByTestId('turnstile-widget')).not.toBeInTheDocument();
      expect(document.getElementById('cf-turnstile-api')).toBeNull();
      first.unmount();

      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = 'site-key-test';
      render(<MultiStepEstimateForm />);
      expect(screen.queryByTestId('turnstile-widget')).not.toBeInTheDocument();
      await advancePastStep1(user);
      await advancePastStep2(user);
      expect(screen.getByTestId('turnstile-widget')).toBeInTheDocument();
      await waitFor(() => {
        expect(document.getElementById('cf-turnstile-api')).toBeTruthy();
      });
      expect(document.getElementById('cf-turnstile-api')?.getAttribute('src')).toContain(
        'challenges.cloudflare.com/turnstile/v0/api.js'
      );
    });

    it('submits without a token when only the site key is set (the server decides)', async () => {
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = 'site-key-test';
      vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));
      render(<MultiStepEstimateForm />);
      await advancePastStep1(user);
      await advancePastStep2(user);
      await fillStep3(user);
      const button = screen.getByRole('button', { name: /get my free estimate/i });
      expect(button).not.toBeDisabled();
      fireEvent.submit(button.closest('form')!);
      await waitFor(() => {
        expect(screen.getByRole('status')).toHaveTextContent(/request received/i);
      });
      const estimateCall = vi
        .mocked(fetch)
        .mock.calls.find(([url]) => url === '/api/estimate');
      expect(estimateCall).toBeTruthy();
      const sent = JSON.parse(String((estimateCall![1] as RequestInit).body));
      expect(sent).not.toHaveProperty('turnstileToken');
    });

    it('resets the Turnstile widget and drops the used token after a failed submit', async () => {
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = 'site-key-test';
      let tokenCallback: ((token: string) => void) | undefined;
      const turnstile = {
        render: vi.fn((_el: HTMLElement, opts: Record<string, unknown>) => {
          tokenCallback = opts.callback as (token: string) => void;
          return 'widget-1';
        }),
        remove: vi.fn(),
        reset: vi.fn(),
      };
      window.turnstile = turnstile;
      try {
        vi.mocked(fetch)
          .mockResolvedValueOnce(new Response(JSON.stringify({ error: 'nope' }), { status: 500 }))
          .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));
        render(<MultiStepEstimateForm />);
        await advancePastStep1(user);
        await advancePastStep2(user);
        await fillStep3(user);
        await waitFor(() => expect(turnstile.render).toHaveBeenCalled());
        await act(async () => tokenCallback?.('token-1'));

        const form = () =>
          screen.getByRole('button', { name: /get my free estimate/i }).closest('form')!;
        fireEvent.submit(form());
        await waitFor(() => expect(turnstile.reset).toHaveBeenCalledWith('widget-1'));

        fireEvent.submit(form());
        await waitFor(() => {
          expect(screen.getByRole('status')).toHaveTextContent(/request received/i);
        });
        const bodies = vi
          .mocked(fetch)
          .mock.calls.filter(([url]) => url === '/api/estimate')
          .map(([, init]) => JSON.parse(String((init as RequestInit).body)));
        expect(bodies).toHaveLength(2);
        expect(bodies[0].turnstileToken).toBe('token-1');
        expect(bodies[1]).not.toHaveProperty('turnstileToken');
      } finally {
        delete window.turnstile;
      }
    });

    it('tags every event with the estimate funnel', async () => {
      render(<MultiStepEstimateForm />);
      await advancePastStep1(user);
      for (const call of vi.mocked(trackEstimateStep).mock.calls) {
        expect(call[2], `${call[0]} is missing its funnel tag`).toBe('estimate');
      }
    });
  });
});
