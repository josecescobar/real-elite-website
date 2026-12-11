import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@real-elite/cal-embed', () => ({ getCalApi: vi.fn(async () => vi.fn()) }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

import ConsultationCTA from './ConsultationCTA';
import { BOOKING_BUTTON_LABEL } from '@/components/booking/BookEstimateVisitButton';

afterEach(() => {
  delete process.env.NEXT_PUBLIC_BOOKING_URL;
});

describe('homepage closing section booking button', () => {
  it('offers the free estimate visit booking when a booking link is set', () => {
    process.env.NEXT_PUBLIC_BOOKING_URL = 'https://app.cal.com/realelitecontracting/free-estimate-visit';
    render(<ConsultationCTA />);
    expect(screen.getByRole('button', { name: BOOKING_BUTTON_LABEL })).toBeInTheDocument();
    expect(screen.getByText('Or pick a time for a free site visit.')).toBeInTheDocument();
    // The existing paths stay.
    expect(screen.getByRole('link', { name: /Schedule a design consultation/ })).toHaveAttribute('href', '/design-consultation');
    expect(screen.getByRole('link', { name: /Request a standard estimate/ })).toHaveAttribute('href', '/estimate');
  });

  it('shows no booking button when no booking link is set', () => {
    render(<ConsultationCTA />);
    expect(screen.queryByRole('button', { name: BOOKING_BUTTON_LABEL })).toBeNull();
  });
});
