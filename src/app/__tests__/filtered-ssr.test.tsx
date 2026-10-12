/**
 * Filtered /reviews and /projects URLs must return the matching subset in the
 * server HTML. A client-only filter hides that subset until JS runs, and it
 * also skips the query when only one service chip would be shown.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { getReviewedServiceSlugs } from '@/lib/reviews';
import { getAllProjects, getProjectsByService } from '@/lib/projects';

vi.mock('next/link', () => ({
  default: ({ children, ...props }: { children: React.ReactNode; [k: string]: unknown }) => (
    <a {...props}>{children}</a>
  ),
}));

vi.mock('next/image', () => ({
  default: ({ src, alt, ...props }: { src: string; alt: string; [k: string]: unknown }) => (
    <img src={src} alt={alt} {...props} />
  ),
}));

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
  notFound: vi.fn(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('lucide-react', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  const mocked: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(actual)) {
    if (typeof val === 'object' || typeof val === 'function') {
      mocked[key] = (props: Record<string, unknown>) => <svg {...props} />;
    } else {
      mocked[key] = val;
    }
  }
  return mocked;
});

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
  trackEstimateStep: vi.fn(),
  trackLead: vi.fn(),
}));

afterEach(() => cleanup());

const ROOFING_QUOTE =
  'Realelite showed up on time, did a good job on repair of roof. I would highly recommend them for a the professional job they did.';
const UNTAGGED_QUOTE = 'Super fast & easy to schedule with. Thank you :)';

function pageText(): string {
  return document.body.textContent ?? '';
}

describe('reviews filtered server HTML', () => {
  it('publishes only roofing, so the untagged Thumbtack quote is the extra row', () => {
    expect(getReviewedServiceSlugs()).toEqual(['roofing']);
  });

  it('shows every published review when the query is empty', async () => {
    const { default: ReviewsPage } = await import('@/app/reviews/page');
    render(await ReviewsPage({ searchParams: Promise.resolve({}) }));
    expect(pageText()).toContain(ROOFING_QUOTE);
    expect(pageText()).toContain(UNTAGGED_QUOTE);
    expect(screen.queryByRole('group', { name: 'Filter reviews by service' })).not.toBeInTheDocument();
  });

  it('returns only the roofing review for ?service=roofing even with a single facet', async () => {
    const { default: ReviewsPage } = await import('@/app/reviews/page');
    render(await ReviewsPage({ searchParams: Promise.resolve({ service: 'roofing' }) }));
    expect(pageText()).toContain(ROOFING_QUOTE);
    expect(pageText()).not.toContain(UNTAGGED_QUOTE);
  });

  it('ignores an unknown service and shows every published review', async () => {
    const { default: ReviewsPage } = await import('@/app/reviews/page');
    render(await ReviewsPage({ searchParams: Promise.resolve({ service: 'electrical' }) }));
    expect(pageText()).toContain(ROOFING_QUOTE);
    expect(pageText()).toContain(UNTAGGED_QUOTE);
  });
});

describe('projects filtered server HTML', () => {
  it('returns only the matching service subset', async () => {
    const { default: ProjectsPage } = await import('@/app/projects/page');
    const all = getAllProjects();
    const roofing = getProjectsByService('roofing');
    render(await ProjectsPage({ searchParams: Promise.resolve({ service: 'roofing' }) }));

    for (const project of roofing) {
      expect(screen.getByRole('heading', { name: project.title })).toBeInTheDocument();
    }
    for (const project of all) {
      if (roofing.some((match) => match.slug === project.slug)) continue;
      expect(screen.queryByRole('heading', { name: project.title })).not.toBeInTheDocument();
    }
  });
});
