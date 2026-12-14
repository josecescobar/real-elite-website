import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Header from './Header';

vi.mock('next/link', () => ({
  default: ({ href, children, onClick, ...props }: { href: string; children: React.ReactNode; onClick?: () => void; [key: string]: unknown }) => (
    <a href={href} onClick={onClick} {...props}>{children}</a>
  ),
}));

const navigation = vi.hoisted(() => ({ pathname: '/' }));

vi.mock('next/navigation', () => ({ usePathname: () => navigation.pathname }));

vi.mock('next/image', () => ({
  default: ({ src, alt, ...props }: { src: string; alt: string; [key: string]: unknown }) => (
    <img src={src} alt={alt} {...props} />
  ),
}));

vi.mock('lucide-react', () => ({
  Menu: () => <span data-testid="menu-icon">Menu</span>,
  X: () => <span data-testid="x-icon">X</span>,
  ChevronDown: () => <span data-testid="chevron-icon">▼</span>,
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
  trackLead: vi.fn(),
}));

vi.mock('./MegaMenu', () => ({
  default: ({ forceClosed }: { forceClosed: boolean }) => <div data-testid="mega-menu" data-closed={String(forceClosed)}>MegaMenu</div>,
}));

vi.mock('@/lib/constants', () => ({
  BUSINESS: {
    phone: '(681) 534-5515',
    phoneRaw: '+16815345515',
  },
}));

vi.mock('@/lib/navigation', () => ({
  PRIMARY_NAV: [
    { label: 'Design-Build', href: '/services', mega: true },
    { label: 'Portfolio', href: '/projects' },
    { label: 'Process', href: '/process' },
    { label: 'Investment', href: '/investment' },
    { label: 'Service Areas', href: '/service-areas' },
    { label: 'About', href: '/about' },
  ],
  NAV_CTA: { label: 'Consultation', href: '/design-consultation' },
  designBuildMenuForPath: () => [
    {
      heading: 'Signature Projects',
      items: [
        { label: 'Kitchens', href: '/services/kitchens', description: 'Kitchens' },
        { label: 'Lower Levels & Basements', href: '/services/basements', description: 'Basements' },
      ],
    },
    {
      heading: 'Exteriors & Repairs',
      items: [{ label: 'Roofing', href: '/services/roofing' }],
    },
  ],
  MOBILE_UTILITY_NAV: [
    { label: 'Contact', href: '/contact' },
    { label: 'Instant Roof Quote', href: '/instant-roof-quote' },
  ],
}));

describe('Header', () => {
  beforeEach(() => {
    navigation.pathname = '/';
  });

  it('renders the logo and company name', () => {
    render(<Header />);
    expect(screen.getByAltText('Real Elite Contracting Logo')).toBeInTheDocument();
    expect(screen.getByText('Real Elite')).toBeInTheDocument();
  });

  it('leads the desktop navigation with Design-Build and ends with About', () => {
    render(<Header />);
    const primary = screen.getByRole('navigation', { name: 'Primary' });
    const labels = Array.from(primary.querySelectorAll('a')).map((a) => a.textContent?.trim());
    expect(labels).toEqual([
      'Design-Build▼',
      'Portfolio',
      'Process',
      'Investment',
      'Service Areas',
      'About',
    ]);
    expect(screen.getByRole('link', { name: /portfolio/i })).toHaveAttribute('href', '/projects');
    expect(screen.getByRole('link', { name: /^investment$/i })).toHaveAttribute('href', '/investment');
  });

  it('renders the mega-menu under the Design-Build trigger', () => {
    render(<Header />);
    expect(screen.getByTestId('mega-menu')).toBeInTheDocument();
    const primary = screen.getByRole('navigation', { name: 'Primary' });
    const trigger = Array.from(primary.querySelectorAll('a')).find((a) =>
      a.textContent?.includes('Design-Build')
    );
    // A plain disclosure of links, not an ARIA menu: no aria-haspopup.
    expect(trigger).not.toHaveAttribute('aria-haspopup');
  });

  it('returns focus to the Design-Build trigger on Escape (not <body>)', async () => {
    const user = userEvent.setup();
    render(<Header />);
    const primary = screen.getByRole('navigation', { name: 'Primary' });
    const trigger = Array.from(primary.querySelectorAll('a')).find((a) =>
      a.textContent?.includes('Design-Build')
    )!;

    trigger.focus();
    await user.keyboard('{Escape}');

    expect(document.activeElement).toBe(trigger);
  });

  it('keeps the menu dismissed until both pointer and focus leave', async () => {
    const user = userEvent.setup();
    render(<Header />);
    const trigger = screen.getByRole('navigation', { name: 'Primary' }).querySelector('a')!;
    const wrapper = trigger.parentElement!;
    fireEvent.mouseEnter(wrapper);
    trigger.focus();
    await user.keyboard('{Escape}');
    fireEvent.mouseLeave(wrapper);
    expect(screen.getByTestId('mega-menu')).toHaveAttribute('data-closed', 'true');
    act(() => screen.getByRole('link', { name: /portfolio/i }).focus());
    expect(screen.getByTestId('mega-menu')).toHaveAttribute('data-closed', 'false');
  });

  it('stays closed while hovering after Escape, and reopens on a new hover even with focus on the trigger', async () => {
    const user = userEvent.setup();
    render(<Header />);
    const trigger = screen.getByRole('navigation', { name: 'Primary' }).querySelector('a')!;
    const wrapper = trigger.parentElement!;
    fireEvent.mouseEnter(wrapper);
    trigger.focus();
    await user.keyboard('{Escape}');
    expect(screen.getByTestId('mega-menu')).toHaveAttribute('data-closed', 'true');
    fireEvent.mouseLeave(wrapper);
    expect(document.activeElement).toBe(trigger);
    expect(screen.getByTestId('mega-menu')).toHaveAttribute('data-closed', 'true');
    fireEvent.mouseEnter(wrapper);
    expect(screen.getByTestId('mega-menu')).toHaveAttribute('data-closed', 'false');
  });

  it('renders phone call link', () => {
    render(<Header />);
    const callLinks = screen.getAllByRole('link', { name: /call|534-5515/i });
    expect(callLinks.length).toBeGreaterThan(0);
    expect(callLinks[0]).toHaveAttribute('href', 'tel:+16815345515');
  });

  it('puts Text next to Call in the mobile header', () => {
    render(<Header />);
    const text = screen.getByRole('link', { name: /^text$/i });
    expect(text).toHaveAttribute('href', expect.stringContaining('sms:+16815345515'));
    expect(text.getAttribute('href')).toContain('free%20estimate');
  });

  it('links Estimate in the header in one click', () => {
    render(<Header />);
    const links = screen.getAllByRole('link', { name: /^estimate$/i });
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link).toHaveAttribute('href', '/estimate');
    }
  });

  it('renders the Consultation CTA, not a free-estimate button', () => {
    render(<Header />);
    const cta = screen.getAllByRole('link', { name: /consultation/i });
    expect(cta.length).toBeGreaterThan(0);
    expect(cta[0]).toHaveAttribute('href', '/design-consultation');
    expect(screen.queryByRole('link', { name: /free estimate/i })).not.toBeInTheDocument();
  });

  describe('mobile menu', () => {
    it('does not show mobile menu by default', () => {
      render(<Header />);
      expect(screen.getByTestId('menu-icon')).toBeInTheDocument();
      expect(screen.getByLabelText(/open menu/i)).toHaveAttribute('aria-expanded', 'false');
    });

    it('opens mobile menu when toggle button is clicked', async () => {
      const user = userEvent.setup();
      render(<Header />);

      await user.click(screen.getByLabelText(/open menu/i));

      expect(screen.getByTestId('x-icon')).toBeInTheDocument();
      expect(screen.getByLabelText(/close menu/i)).toHaveAttribute('aria-expanded', 'true');
    });

    it('closes mobile menu when toggle button is clicked again', async () => {
      const user = userEvent.setup();
      render(<Header />);

      await user.click(screen.getByLabelText(/open menu/i));
      expect(screen.getByTestId('x-icon')).toBeInTheDocument();

      await user.click(screen.getByLabelText(/close menu/i));
      expect(screen.getByTestId('menu-icon')).toBeInTheDocument();
    });

    it('closes mobile menu when a non-mega link is clicked', async () => {
      const user = userEvent.setup();
      render(<Header />);

      await user.click(screen.getByLabelText(/open menu/i));
      expect(screen.getByTestId('x-icon')).toBeInTheDocument();

      const aboutLinks = screen.getAllByRole('link', { name: /^about$/i });
      await user.click(aboutLinks[aboutLinks.length - 1]);

      expect(screen.getByTestId('menu-icon')).toBeInTheDocument();
    });

    it('closes the drawer when the Design-Build link points to the current page', async () => {
      navigation.pathname = '/services';
      const user = userEvent.setup();
      render(<Header />);
      await user.click(screen.getByLabelText(/open menu/i));
      const mobileNav = screen.getByRole('navigation', { name: 'Primary (mobile)' });
      await user.click(mobileNav.querySelector('a[href="/services"]')!);
      expect(screen.getByLabelText(/open menu/i)).toHaveAttribute('aria-expanded', 'false');
    });

    it('expands the design-build submenu in the mobile menu', async () => {
      const user = userEvent.setup();
      render(<Header />);

      await user.click(screen.getByLabelText(/open menu/i));
      await user.click(screen.getByLabelText(/toggle design-build menu/i));

      expect(screen.getByRole('link', { name: /kitchens/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /roofing/i })).toBeInTheDocument();
    });

    it('keeps the secondary routes reachable from the drawer', async () => {
      const user = userEvent.setup();
      render(<Header />);

      await user.click(screen.getByLabelText(/open menu/i));

      expect(screen.getByRole('link', { name: /^contact$/i })).toHaveAttribute('href', '/contact');
      expect(screen.getByRole('link', { name: /instant roof quote/i })).toHaveAttribute(
        'href',
        '/instant-roof-quote'
      );
    });

    it('closes when the route changes (e.g. after tapping the Design-Build parent link)', async () => {
      const user = userEvent.setup();
      const { rerender } = render(<Header />);

      await user.click(screen.getByLabelText(/open menu/i));
      expect(screen.getByLabelText(/close menu/i)).toHaveAttribute('aria-expanded', 'true');

      navigation.pathname = '/services';
      rerender(<Header />);

      expect(screen.getByLabelText(/open menu/i)).toHaveAttribute('aria-expanded', 'false');
      expect(document.getElementById('mobile-menu')).toBeNull();
    });

    it('gives drawer links a 44px tap height', async () => {
      const user = userEvent.setup();
      render(<Header />);

      await user.click(screen.getByLabelText(/open menu/i));
      await user.click(screen.getByLabelText(/toggle design-build menu/i));

      const more = screen.getByRole('navigation', { name: 'More' });
      for (const link of more.querySelectorAll('a')) expect(link).toHaveClass('min-h-11');
      expect(screen.getByRole('link', { name: /kitchens/i })).toHaveClass('min-h-11');
      expect(screen.getByLabelText(/toggle design-build menu/i)).toHaveClass('p-3.5');
    });

    it('sizes the drawer to the dynamic viewport so iOS toolbars do not clip it', async () => {
      const user = userEvent.setup();
      render(<Header />);
      await user.click(screen.getByLabelText(/open menu/i));
      expect(document.getElementById('mobile-menu')).toHaveClass('max-h-[calc(100dvh-4.5rem)]');
    });
  });

  it('hides the mobile Estimate text link below 360px (the sticky bar carries it)', () => {
    render(<Header />);
    const mobileEstimate = screen
      .getAllByRole('link', { name: /^estimate$/i, hidden: true })
      .find((a) => a.className.includes('min-[360px]:inline-flex'));
    expect(mobileEstimate).toBeDefined();
    expect(mobileEstimate).toHaveClass('hidden');
  });
});
