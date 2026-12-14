import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import KitchenVisualizer, { SEND_PICKS_LABEL } from './KitchenVisualizer';

vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn() }));
vi.mock('@/lib/attribution', () => ({ attributionPayload: () => ({}) }));
vi.mock('@/components/shared/TurnstileWidget', () => ({ default: () => null, turnstilePayload: () => ({}) }));
afterEach(() => vi.unstubAllGlobals());

describe('kitchen visualizer quick visit handoff', () => {
  it('sends nothing until asked, then submits the picks in the message', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}'));
    vi.stubGlobal('fetch', fetchMock);
    render(<KitchenVisualizer />);
    expect(screen.queryByLabelText('Name')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: SEND_PICKS_LABEL }));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Project type')).toHaveValue('kitchens');
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Synthetic visitor' } });
    fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '202555' + '0123' } });
    fireEvent.change(screen.getByLabelText('ZIP code'), { target: { value: '20147' } });
    fireEvent.submit(screen.getByLabelText('Name').closest('form')!);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, request] = fetchMock.mock.calls[0];
    const body = JSON.parse(request.body);
    expect(url).toBe('/api/estimate');
    expect(body).toMatchObject({ form: 'quick_visit', service: 'Kitchen remodeling' });
    expect(body.message).toMatch(/^Kitchen visualizer picks:\nKitchen look: /);
    expect(body.message).toContain(screen.getByTestId('summary').textContent);
    expect(body.message).not.toMatch(/\$|USD|dollars/i);
    await screen.findByText('Your request has been received. A project lead will review it.');
    expect(screen.getByRole('link', { name: 'What to expect at your first visit' })).toHaveAttribute('href', '/your-first-visit');
  });

  it('hides the form and carries new picks when a pick changes', () => {
    render(<KitchenVisualizer />);
    fireEvent.click(screen.getByRole('button', { name: SEND_PICKS_LABEL }));
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Two-tone navy/ }));
    expect(screen.queryByLabelText('Name')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: SEND_PICKS_LABEL }));
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
  });
});
