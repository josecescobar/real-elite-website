import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import Header from './Header';
import ServicesMegaMenu from './MegaMenu';

vi.mock('next/navigation', () => ({ usePathname: () => '/' }));
vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn() }));

describe('ServicesMegaMenu', () => {
  it('uses no heading elements for its column labels', () => {
    const { container } = render(<ServicesMegaMenu />);
    expect(container.querySelectorAll('h1, h2, h3, h4, h5, h6')).toHaveLength(0);
  });

  it('leaves the page h1 as the first heading when rendered under the real header', () => {
    render(
      <>
        <Header />
        <main>
          <h1>Page title</h1>
          <h2>Section</h2>
        </main>
      </>
    );
    const first = document.querySelector('h1, h2, h3, h4, h5, h6');
    expect(first?.tagName).toBe('H1');
    expect(first).toHaveTextContent('Page title');
  });

  it('force-hides the panel when dismissed', () => {
    const { container } = render(<ServicesMegaMenu forceClosed />);
    expect(container.querySelector('nav')).toHaveClass('invisible!');
  });
});
