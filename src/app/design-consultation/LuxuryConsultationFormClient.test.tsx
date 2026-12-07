import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { trackEstimateStep, trackEvent, trackLead } from '@/lib/analytics';
import { primaryCtaForService } from '@/lib/cta-intent';
import LuxuryConsultationFormClient from './LuxuryConsultationFormClient';

const navigation = vi.hoisted(() => ({ query: '' }));

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(navigation.query),
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
  trackEstimateStep: vi.fn(),
  trackLead: vi.fn(),
}));

vi.mock('@/lib/attribution', () => ({
  attributionPayload: () => ({
    utm_source: 'loudoun-campaign',
    landing_page: '/services/decks/loudoun-county-va',
  }),
}));

function renderDeckConsultation() {
  const cta = primaryCtaForService('decks', {
    luxuryMarket: true,
    consultationType: 'outdoor-living',
  });
  navigation.query = new URL(cta.href, 'https://www.realelitecontracting.com').search;
  render(<LuxuryConsultationFormClient />);
}

function completeIntake(budget: string, opts: { referral?: string } = {}) {
  fireEvent.change(screen.getByLabelText('Where is the house? (optional)'), { target: { value: 'ashburn' } });
  fireEvent.change(screen.getByLabelText('Investment range (optional)'), { target: { value: budget } });
  if (opts.referral) {
    fireEvent.change(screen.getByLabelText(/How did you hear about us/), {
      target: { value: opts.referral },
    });
  }
  fireEvent.change(screen.getByLabelText('Project timeline (optional)'), { target: { value: '3-6' } });
  fireEvent.click(screen.getByRole('button', { name: 'Undecided / open to it' }));
  fireEvent.change(screen.getByLabelText("When's a good time to call? (optional)"), {
    target: { value: 'next-week' },
  });
  fireEvent.change(screen.getByLabelText('Project ZIP code'), { target: { value: '20147' } });
  fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Test Homeowner' } });
  fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '2025550123' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'test@example.com' } });
  fireEvent.change(screen.getByLabelText('What are you planning?'), {
    target: { value: 'A covered deck for our backyard.' },
  });
}

beforeEach(() => {
  navigation.query = '';
  vi.clearAllMocks();
  vi.stubGlobal('fetch', vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('consultation query preselection', () => {
  it.each([
    ['kitchen', 'Kitchen Renovation'],
    ['bathroom', 'Primary Bath / Suite'],
    ['basement', 'Lower-Level Finishing'],
    ['whole-home', 'Whole-Home Renovation'],
    ['addition', 'Addition or Expansion'],
    ['outdoor-living', 'Outdoor Living / Custom Deck'],
    ['other', 'Other Premium Project'],
  ])('preselects %s in the rendered form', (type, label) => {
    navigation.query = `type=${type}`;
    render(<LuxuryConsultationFormClient />);

    const projectChoices = within(screen.getByRole('group', { name: 'Project type' }));
    expect(projectChoices.getByRole('button', { name: label })).toHaveAttribute('aria-pressed', 'true');
    expect(projectChoices.getAllByRole('button', { pressed: true })).toHaveLength(1);
  });

  it.each(['', 'type=', 'type=unknown-project'])('leaves unsupported or absent query %j unselected', (query) => {
    navigation.query = query;
    render(<LuxuryConsultationFormClient />);

    const projectChoices = within(screen.getByRole('group', { name: 'Project type' }));
    expect(projectChoices.queryAllByRole('button', { pressed: true })).toHaveLength(0);
  });
});

describe('outdoor-living consultation submission', () => {
  it.each([
    ['under-50', 'Under $50K'],
    ['50-100', '$50K – $100K'],
  ])('submits the %s budget through the existing lead contract', async (budget, budgetLabel) => {
    vi.mocked(fetch).mockResolvedValue(new Response('{}', { status: 200 }));
    renderDeckConsultation();
    completeIntake(budget, { referral: 'agent' });

    fireEvent.click(screen.getByRole('button', { name: 'Request Phone Consultation' }));

    const success = await screen.findByRole('status');
    expect(success).toHaveTextContent("We'll call you.");
    expect(success).toHaveTextContent("won't text this number");
    await waitFor(() => expect(success).toHaveFocus());
    expect(fetch).toHaveBeenCalledOnce();
    const [url, request] = vi.mocked(fetch).mock.calls[0];
    expect(url).toBe('/api/estimate');
    expect(request).toMatchObject({ method: 'POST', headers: { 'Content-Type': 'application/json' } });
    expect(JSON.parse(request?.body as string)).toEqual({
      fullName: 'Test Homeowner',
      email: 'test@example.com',
      phone: '2025550123',
      service: '[Luxury Consultation] Outdoor Living / Custom Deck',
      zip: '20147',
      town: 'Ashburn',
      propertyType: 'Designer: Undecided / open to it · Call window: Sometime next week',
      timeline: '3–6 months',
      budgetRange: budgetLabel,
      referralSource: 'A real estate agent',
      message: 'A covered deck for our backyard.',
      utm_source: 'loudoun-campaign',
      landing_page: '/services/decks/loudoun-county-va',
      website: '',
      smsConsent: false,
      smsConsentTextVersion: '2026-09-30',
      pageUrl: window.location.href,
    });
    expect(trackEvent).toHaveBeenCalledWith('form_submit', {
      form: 'luxury_consultation', projectType: 'outdoor-living', budget, town: 'ashburn',
    });
    expect(trackLead).toHaveBeenCalledExactlyOnceWith({
      lead_type: 'luxury_consultation',
      zip: '20147',
      town: 'Ashburn',
      service: 'Outdoor Living / Custom Deck',
      value_band: budgetLabel,
    });
    expect(trackEstimateStep).toHaveBeenCalledWith('submit', 1, 'luxury_consultation', {
      projectType: 'outdoor-living', budget, town: 'ashburn',
    });
  });

  it('adds the text opt-in on the confirmation only after the consent box is checked', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response('{}', { status: 200 }));
    renderDeckConsultation();
    completeIntake('50-100');
    fireEvent.click(
      screen.getByRole('checkbox', {
        name: /yes, real elite contracting may text me at the number above/i,
      })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Request Phone Consultation' }));
    expect(await screen.findByRole('status')).toHaveTextContent('may text this number');
  });

  it('omits referralSource from the payload when the optional field is blank', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response('{}', { status: 200 }));
    renderDeckConsultation();
    completeIntake('100-200');

    fireEvent.click(screen.getByRole('button', { name: 'Request Phone Consultation' }));
    await screen.findByRole('status');

    const [, request] = vi.mocked(fetch).mock.calls[0];
    const body = JSON.parse(request?.body as string);
    expect(body).not.toHaveProperty('referralSource');
    expect(body.town).toBe('Ashburn');
  });

  it('starts the budget bands at Under $50K so smaller leads are routed, not rejected', () => {
    renderDeckConsultation();
    expect(within(screen.getByLabelText('Investment range (optional)')).getAllByRole('option').map((option) => [
      (option as HTMLOptionElement).value, option.textContent,
    ])).toEqual([
      ['', 'Select an investment range…'],
      ['under-50', 'Under $50K'],
      ['50-100', '$50K – $100K'],
      ['100-200', '$100K – $200K'],
      ['200-400', '$200K – $400K'],
      ['400-plus', '$400K+'],
      ['unsure', 'Not sure yet'],
    ]);

    fireEvent.change(screen.getByLabelText('Investment range (optional)'), { target: { value: 'under-50' } });
    const note = screen.getByText(/usually move faster through our/);
    expect(note).toBeInTheDocument();
    expect(within(note).getByRole('link', { name: 'standard estimate' })).toHaveAttribute('href', '/estimate');
  });

  it('requires a ZIP before submitting', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response('{}', { status: 200 }));
    renderDeckConsultation();
    completeIntake('100-200');
    fireEvent.change(screen.getByLabelText('Project ZIP code'), { target: { value: '' } });

    fireEvent.click(screen.getByRole('button', { name: 'Request Phone Consultation' }));

    expect(await screen.findByText('ZIP code is required.')).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('keeps the intake after a failed request and records a lead only after a successful retry', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response('{"error":"Try again"}', { status: 503 }))
      .mockResolvedValueOnce(new Response('{}', { status: 200 }));
    renderDeckConsultation();
    completeIntake('50-100');

    fireEvent.click(screen.getByRole('button', { name: 'Request Phone Consultation' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong. Please call');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Investment range (optional)')).toHaveValue('50-100');
    expect(screen.getByLabelText('Full name')).toHaveValue('Test Homeowner');
    expect(trackLead).not.toHaveBeenCalled();
    expect(trackEvent).not.toHaveBeenCalledWith('form_submit', expect.anything());

    const retry = screen.getByRole('button', { name: 'Request Phone Consultation' });
    expect(retry).toBeEnabled();
    fireEvent.click(retry);

    await screen.findByRole('status');
    await waitFor(() => expect(trackLead).toHaveBeenCalledOnce());
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});


describe('six essential consultation fields', () => {
  function fillEssentials() {
    fireEvent.change(screen.getByLabelText('Project ZIP code'), { target: { value: '17201' } });
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Test Homeowner' } });
    fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '2025550123' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText('What are you planning?'), { target: { value: 'A covered deck.' } });
  }

  it('marks exactly six essentials and labels the other intake fields optional', () => {
    const { container } = render(<LuxuryConsultationFormClient />);
    expect(container.querySelectorAll('[required], [aria-required="true"]')).toHaveLength(6);
    for (const label of ['Where is the house?', 'Investment range', 'Project timeline', "When's a good time to call?"]) {
      expect(screen.getByLabelText(`${label} (optional)`)).not.toBeRequired();
    }
    expect(screen.getByRole('group', { name: /designer or architect.*optional/ })).toBeInTheDocument();
    expect(screen.getByLabelText(/How did you hear about us.*optional/)).not.toBeRequired();
  });

  it('submits with every optional field blank and preserves lead analytics', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response('{}', { status: 200 }));
    renderDeckConsultation();
    fillEssentials();
    fireEvent.click(screen.getByRole('button', { name: 'Request Phone Consultation' }));
    await screen.findByRole('status');
    const body = JSON.parse(vi.mocked(fetch).mock.calls[0][1]?.body as string);
    expect(body).toMatchObject({ zip: '17201', message: 'A covered deck.', town: '', budgetRange: '', timeline: '', propertyType: '', smsConsent: false });
    expect(trackEvent).toHaveBeenCalledWith('form_submit', { form: 'luxury_consultation', projectType: 'outdoor-living', budget: '', town: '' });
    expect(trackLead).toHaveBeenCalledExactlyOnceWith({ lead_type: 'luxury_consultation', zip: '17201', town: '', service: 'Outdoor Living / Custom Deck', value_band: undefined });
  });

  it.each(['Full name', 'Phone', 'Email', 'Project ZIP code', 'What are you planning?'])('blocks a missing %s', (label) => {
    renderDeckConsultation();
    fillEssentials();
    fireEvent.change(screen.getByLabelText(label), { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Request Phone Consultation' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('blocks a missing project type', () => {
    render(<LuxuryConsultationFormClient />);
    fillEssentials();
    fireEvent.click(screen.getByRole('button', { name: 'Request Phone Consultation' }));
    expect(screen.getByText('Select the project type.')).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });
});
