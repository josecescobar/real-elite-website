import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import Footer from './Footer';
import { ALL_SERVICE_AREAS } from '@/lib/constants';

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

describe('Footer service areas', () => {
  it('links the Fairfax, Montgomery and Howard county hubs on every page', () => {
    const { container } = render(<Footer />);
    const hrefs = Array.from(container.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    const active = new Set(ALL_SERVICE_AREAS.map((a) => a.slug));
    for (const slug of ['fairfax-county-va', 'montgomery-county-md', 'howard-county-md']) {
      expect(active.has(slug), slug).toBe(true);
      expect(hrefs, slug).toContain(`/service-areas/${slug}`);
    }
  });
});
