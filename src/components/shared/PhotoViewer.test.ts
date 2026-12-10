import { describe, it, expect, vi } from 'vitest';

vi.mock('yet-another-react-lightbox', () => ({ default: () => null }));
vi.mock('yet-another-react-lightbox/plugins/zoom', () => ({ default: {} }));
vi.mock('yet-another-react-lightbox/plugins/captions', () => ({ default: {} }));
vi.mock('yet-another-react-lightbox/plugins/counter', () => ({ default: {} }));
vi.mock('@/lib/image-dimensions', () => ({
  IMAGE_DIMENSIONS: {
    '/portrait.webp': { width: 1200, height: 1600 },
    '/wide.jpg': { width: 1600, height: 900 },
  },
}));

import { toSlide as toSlideRaw } from './PhotoViewer';

type Slide = ReturnType<typeof toSlideRaw> & { srcSet?: { src: string; width: number; height: number }[] };
const toSlide = (p: Parameters<typeof toSlideRaw>[0]) => toSlideRaw(p) as Slide;

describe('toSlide dimensions', () => {
  it('passes real portrait dimensions through (not 3:2)', () => {
    const s = toSlide({ src: '/portrait.webp', alt: 'p' });
    expect(s).toMatchObject({ width: 1200, height: 1600 });
    expect(s.srcSet).toEqual([
      expect.objectContaining({ width: 640, height: 853 }),
      expect.objectContaining({ width: 1080, height: 1440 }),
      expect.objectContaining({ width: 1920, height: 2560 }),
    ]);
  });

  it('keeps landscape ratio for landscape photos', () => {
    const s = toSlide({ src: '/wide.jpg', alt: 'w' });
    expect(s).toMatchObject({ width: 1600, height: 900 });
    expect(s.srcSet?.[0]).toMatchObject({ width: 640, height: 360 });
  });

  it('prefers explicit width/height on the photo', () => {
    const s = toSlide({ src: '/wide.jpg', alt: 'w', width: 100, height: 200 });
    expect(s).toMatchObject({ width: 100, height: 200 });
  });

  it('omits width/height/srcSet when the size is unknown instead of guessing', () => {
    const s = toSlide({ src: '/unknown.jpg', alt: 'u' }) as unknown as Record<string, unknown>;
    expect(s).not.toHaveProperty('width');
    expect(s).not.toHaveProperty('height');
    expect(s).not.toHaveProperty('srcSet');
    expect(s.src).toContain('/_next/image?url=');
  });
});
