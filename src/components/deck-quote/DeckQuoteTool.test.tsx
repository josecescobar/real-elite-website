import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import DeckQuoteTool from './DeckQuoteTool';
import { DECK_MATERIALS } from '@/lib/deck-estimate';

vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn() }));
vi.mock('@/lib/attribution', () => ({ attributionPayload: () => ({}) }));
vi.mock('@/components/shared/TurnstileWidget', () => ({ default: () => null, turnstilePayload: () => ({}) }));
afterEach(() => vi.unstubAllGlobals());

function review(material: string) {
  fireEvent.click(screen.getByRole('button', { name: '12 × 16' }));
  fireEvent.click(screen.getByRole('button', { name: /Raised/ }));
  fireEvent.click(screen.getByRole('button', { name: new RegExp(material) }));
  fireEvent.click(screen.getByRole('button', { name: 'Review my choices' }));
}

describe('deck planner quick visit handoff', () => {
  it.each(DECK_MATERIALS)('sends size and $label without a price', async ({ label }) => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}'));
    vi.stubGlobal('fetch', fetchMock);
    const { container } = render(<DeckQuoteTool />);
    review(label);
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Send my deck plan and book a free visit' }));
    expect(container.querySelector('form form')).toBeNull();
    expect(screen.getByLabelText('Project type')).toHaveValue('decks');
    expect(screen.getByRole('checkbox')).not.toBeChecked();
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Synthetic visitor' } });
    fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '202555' + '0123' } });
    fireEvent.change(screen.getByLabelText('ZIP code'), { target: { value: '20854' } });
    fireEvent.submit(screen.getByLabelText('Name').closest('form')!);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, request] = fetchMock.mock.calls[0];
    const body = JSON.parse(request.body);
    expect(url).toBe('/api/estimate');
    expect(body).toMatchObject({ form: 'quick_visit', service: 'Decks & outdoor living', message: `Deck plan: 12 × 16 ft (192 sq ft). Elevation: Raised. Material: ${label}.` });
    expect(body.message).not.toMatch(/\$|USD|dollars|price:\s*\d/i);
    expect(container.textContent).not.toMatch(/\$|USD|\d+\s*dollars/i);
    await screen.findByText('Your request has been received. A project lead will review it.');
  });

  it('requires valid choices and hides the form when choices change', () => {
    render(<DeckQuoteTool />);
    fireEvent.click(screen.getByRole('button', { name: 'Review my choices' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText('Send my deck plan and book a free visit')).toBeNull();
    review('Composite');
    fireEvent.click(screen.getByRole('button', { name: 'Send my deck plan and book a free visit' }));
    fireEvent.change(screen.getByLabelText('Width (ft)'), { target: { value: '20' } });
    expect(screen.queryByLabelText('Name')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Review my choices' }));
    fireEvent.click(screen.getByRole('button', { name: 'Send my deck plan and book a free visit' }));
    expect(screen.getByRole('status')).toHaveTextContent('320 sq ft');
  });
});
