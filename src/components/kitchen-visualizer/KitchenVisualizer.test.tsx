import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import KitchenVisualizer from './KitchenVisualizer';

vi.mock('@/components/booking/BookEstimateVisitButton', () => ({
  default: () => <button type="button">Book a free estimate visit</button>,
}));

const title = () => screen.getByTestId('look-title').textContent;
const vars = () => (screen.getByTestId('kitchen-drawing') as unknown as SVGElement).style;

afterEach(() => {
  delete process.env.NEXT_PUBLIC_BOOKING_URL;
});

describe('KitchenVisualizer', () => {
  it('shows a free estimate visit link to the estimate form when booking is not configured', () => {
    delete process.env.NEXT_PUBLIC_BOOKING_URL;
    render(<KitchenVisualizer />);
    expect(screen.queryByRole('button', { name: 'Book a free estimate visit' })).toBeNull();
    const link = screen.getByRole('link', { name: 'Request a free estimate visit' });
    expect(link).toHaveAttribute('href', '/contact#estimate');
  });

  it('shows the booking button and no fallback link when booking is configured', () => {
    process.env.NEXT_PUBLIC_BOOKING_URL = 'https://booking.example.com/real-elite/free-estimate-visit';
    render(<KitchenVisualizer />);
    expect(screen.getByRole('button', { name: 'Book a free estimate visit' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Request a free estimate visit' })).toBeNull();
  });

  it('starts on the premium look', () => {
    render(<KitchenVisualizer />);
    expect(title()).toBe('Warm wood + white quartz');
    expect(vars().getPropertyValue('--kv-lo')).toBe('#c99a66');
  });

  it('switches looks and repaints', () => {
    render(<KitchenVisualizer />);
    fireEvent.click(screen.getByRole('button', { name: /Two-tone navy/ }));
    expect(title()).toBe('Two-tone navy / white');
    expect(vars().getPropertyValue('--kv-lo')).toBe('#26395a');
    expect(screen.getByTestId('summary').textContent).toContain('Lower cabinets: Ink blue');
  });

  it('a chip change becomes "Your mix" and updates the summary', () => {
    render(<KitchenVisualizer />);
    fireEvent.click(screen.getByRole('button', { name: 'Countertop: Black granite' }));
    expect(title()).toBe('Your mix');
    expect(screen.getByRole('button', { name: 'Countertop: Black granite' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('summary').textContent).toContain('Countertop: Black granite');
    expect(screen.getByTestId('summary').textContent).toContain('Custom mix, started from Warm wood + white quartz');
  });

  it('Today shows the dated kitchen and New look restores picks', () => {
    render(<KitchenVisualizer />);
    fireEvent.click(screen.getByRole('button', { name: 'Today' }));
    expect(title()).toMatch(/^Today/);
    expect(vars().getPropertyValue('--kv-lo')).toBe('#c4843c');
    fireEvent.click(screen.getByRole('button', { name: 'New look' }));
    expect(title()).toBe('Warm wood + white quartz');
  });

  it('does not offer dated finishes as chips', () => {
    render(<KitchenVisualizer />);
    expect(screen.queryByRole('button', { name: /Honey oak/ })).toBeNull();
  });

  it('reset returns to the look', () => {
    render(<KitchenVisualizer />);
    fireEvent.click(screen.getByRole('button', { name: 'Floor: Dark walnut' }));
    expect(title()).toBe('Your mix');
    fireEvent.click(screen.getByRole('button', { name: 'Reset this look' }));
    expect(title()).toBe('Warm wood + white quartz');
  });

  it('copies the summary and offers booking', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    process.env.NEXT_PUBLIC_BOOKING_URL = 'https://booking.example.com/real-elite/free-estimate-visit';
    render(<KitchenVisualizer />);
    expect(screen.getByRole('button', { name: 'Book a free estimate visit' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Copy my picks' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Copied.'));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('Kitchen look: Warm wood + white quartz'));
  });
});
