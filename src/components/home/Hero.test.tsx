import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import Hero from './Hero';
import VeteranTrust from './VeteranTrust';
import ConsultationCTA from './ConsultationCTA';
import { BUSINESS } from '@/lib/constants';

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('next/image', () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

describe('homepage hero', () => {
  it('says the first step is free and puts the phone number on the first screen', () => {
    const { container } = render(<Hero />);
    expect(container.textContent).toContain('The call and the first site visit are free.');
    expect(screen.getByRole('link', { name: `Call ${BUSINESS.phone}` })).toHaveAttribute(
      'href',
      `tel:${BUSINESS.phoneRaw}`
    );
  });

  it('keeps the consultation as the primary action', () => {
    render(<Hero />);
    expect(screen.getByRole('link', { name: /schedule a design consultation/i })).toHaveAttribute(
      'href',
      '/design-consultation'
    );
  });
});

describe('homepage closing CTA', () => {
  it('repeats that the call and first site visit are free', () => {
    const { container } = render(<ConsultationCTA />);
    expect(container.textContent?.replace(/\s+/g, ' ')).toContain(
      'The call and the first site visit are free.'
    );
  });
});

describe('homepage "who builds it" headline', () => {
  it('leads with the family-run, one-project-lead line', () => {
    render(<VeteranTrust />);
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading.textContent).toBe('Family-run.One project lead,start to finish.');
  });
});
