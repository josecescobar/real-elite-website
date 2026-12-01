import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ContactLinkTracker from './ContactLinkTracker';
import PhoneLink from './PhoneLink';
import SmsLink from './SmsLink';
import { Button } from '@/components/shared/Button';
import { trackEvent } from '@/lib/analytics';
import {
  EARLY_CONTACT_CLICK_SCRIPT,
  EARLY_CONTACT_CLICKS_KEY,
  EARLY_CONTACT_CLICKS_STOP_KEY,
} from '@/lib/contact-link-tracking';

vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn() }));

type EarlyWindow = Window & Record<string, unknown>;

/** jsdom has no dialer; stop the tel:/sms: navigation it would log as unimplemented. */
const swallowNavigation = (event: Event) => event.preventDefault();

beforeEach(() => {
  vi.mocked(trackEvent).mockClear();
  document.addEventListener('click', swallowNavigation);
});

afterEach(() => {
  document.removeEventListener('click', swallowNavigation);
  const w = window as unknown as EarlyWindow;
  (w[EARLY_CONTACT_CLICKS_STOP_KEY] as (() => void) | undefined)?.();
  delete w[EARLY_CONTACT_CLICKS_KEY];
  delete w[EARLY_CONTACT_CLICKS_STOP_KEY];
});

describe('ContactLinkTracker — links nothing else tracks', () => {
  it('fires phone_click for a plain <a href="tel:">', async () => {
    render(
      <>
        <ContactLinkTracker />
        <a href="tel:+16815345515">Call the office</a>
      </>
    );
    await userEvent.click(screen.getByRole('link'));
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith('phone_click', {
      location: 'unlabeled_link',
    });
  });

  it('fires sms_click for a plain <a href="sms:">, from a click on a child element', async () => {
    render(
      <>
        <ContactLinkTracker />
        <a href="sms:+16815345515" data-ga-location="article_body">
          <span>Text us</span>
        </a>
      </>
    );
    await userEvent.click(screen.getByText('Text us'));
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith('sms_click', { location: 'article_body' });
  });

  it('covers the shared Button, which renders a bare tel: anchor', async () => {
    render(
      <>
        <ContactLinkTracker />
        <Button href="tel:+16815345515">Call now</Button>
      </>
    );
    await userEvent.click(screen.getByRole('link'));
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith('phone_click', {
      location: 'unlabeled_link',
    });
  });

  it('ignores every other link', async () => {
    render(
      <>
        <ContactLinkTracker />
        <a href="mailto:info@example.com">Email</a>
        <a href="#estimate">Estimate</a>
      </>
    );
    await userEvent.click(screen.getByText('Email'));
    await userEvent.click(screen.getByText('Estimate'));
    expect(trackEvent).not.toHaveBeenCalled();
  });
});

describe('ContactLinkTracker — no double counting', () => {
  it('counts a PhoneLink tap once', async () => {
    render(
      <>
        <ContactLinkTracker />
        <PhoneLink location="hero">Call</PhoneLink>
      </>
    );
    await userEvent.click(screen.getByRole('link'));
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith('phone_click', { location: 'hero' });
  });

  it('counts an SmsLink tap once', async () => {
    render(
      <>
        <ContactLinkTracker />
        <SmsLink location="hero">Text</SmsLink>
      </>
    );
    await userEvent.click(screen.getByRole('link'));
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith('sms_click', { location: 'hero' });
  });
});

describe('taps made before hydration', () => {
  /** Run the inline script the way the browser does, from the document. */
  function runEarlyScript() {
    new Function(EARLY_CONTACT_CLICK_SCRIPT)();
  }

  it('are recorded by the inline script and sent when the tracker mounts', () => {
    // Server HTML: the link exists, React has not attached anything yet.
    document.body.innerHTML =
      '<a id="call" href="tel:+16815345515" data-ga-event="phone_click" data-ga-location="sticky_mobile">Call</a>' +
      '<a id="mail" href="mailto:info@example.com">Email</a>';
    runEarlyScript();

    document.getElementById('call')!.click();
    document.getElementById('mail')!.click();
    expect(trackEvent).not.toHaveBeenCalled();
    expect((window as unknown as EarlyWindow)[EARLY_CONTACT_CLICKS_KEY]).toEqual([
      { href: 'tel:+16815345515', location: 'sticky_mobile', path: window.location.pathname },
    ]);

    render(<ContactLinkTracker />);

    expect(trackEvent).toHaveBeenCalledExactlyOnceWith('phone_click', {
      location: 'sticky_mobile',
      page_path: window.location.pathname,
      before_hydration: true,
    });
    expect((window as unknown as EarlyWindow)[EARLY_CONTACT_CLICKS_KEY]).toEqual([]);
    document.body.innerHTML = '';
  });

  it('stops listening once the tracker has taken over', () => {
    document.body.innerHTML = '<a id="call" href="tel:+16815345515">Call</a>';
    runEarlyScript();
    render(<ContactLinkTracker />);
    vi.mocked(trackEvent).mockClear();

    document.getElementById('call')!.click();

    // Exactly one event, from the tracker; nothing piles up in the early queue.
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith('phone_click', {
      location: 'unlabeled_link',
    });
    expect((window as unknown as EarlyWindow)[EARLY_CONTACT_CLICKS_KEY]).toEqual([]);
    document.body.innerHTML = '';
  });

  it('does nothing when the inline script never ran', () => {
    expect(() => render(<ContactLinkTracker />)).not.toThrow();
    expect(trackEvent).not.toHaveBeenCalled();
  });
});

describe('a tap that lands while React is hydrating', () => {
  /**
   * Codex review 2026-11-30 (P2): the inline script and React's own handler
   * both saw a click made right after hydrateRoot started, so one tap sent
   * two phone_click events.
   */
  it('is counted once', async () => {
    // The repo has no @types/react-dom, so these two are typed by hand.
    type Root = { unmount(): void };
    // @ts-expect-error untyped module
    const server = (await import('react-dom/server')) as {
      renderToString: (node: ReactNode) => string;
    };
    // @ts-expect-error untyped module
    const client = (await import('react-dom/client')) as {
      hydrateRoot: (container: Element, node: ReactNode) => Root;
    };
    const { renderToString } = server;
    const { hydrateRoot } = client;
    const { act } = await import('react');

    const tree = (
      <>
        <ContactLinkTracker />
        <PhoneLink location="sticky_mobile">Call</PhoneLink>
      </>
    );
    const container = document.createElement('div');
    document.body.appendChild(container);
    container.innerHTML = renderToString(tree); // what the server sent
    new Function(EARLY_CONTACT_CLICK_SCRIPT)(); // the inline script in <body>

    let root: Root | undefined;
    await act(async () => {
      root = hydrateRoot(container, tree);
      // Same task as hydrateRoot: React has its root listener, the early
      // script still has its own, and no effect has run yet.
      container.querySelector('a')!.click();
    });

    const phoneClicks = vi
      .mocked(trackEvent)
      .mock.calls.filter(([name]) => name === 'phone_click');
    expect(phoneClicks).toHaveLength(1);
    expect(phoneClicks[0][1]).toMatchObject({ location: 'sticky_mobile' });

    // And the next tap, after hydration, is counted once by PhoneLink alone.
    vi.mocked(trackEvent).mockClear();
    await act(async () => {
      container.querySelector('a')!.click();
    });
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith('phone_click', {
      location: 'sticky_mobile',
    });

    await act(async () => root?.unmount());
    container.remove();
  });
});
