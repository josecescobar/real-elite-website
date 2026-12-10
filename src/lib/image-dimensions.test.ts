import { describe, it, expect } from 'vitest';
import { IMAGE_DIMENSIONS } from './image-dimensions';
import { GALLERY_IMAGES } from './constants';
import { PROJECTS } from './projects';

describe('IMAGE_DIMENSIONS', () => {
  it('has real dimensions for every gallery and project gallery photo', () => {
    const srcs = [
      ...GALLERY_IMAGES.map((g) => g.src),
      ...PROJECTS.flatMap((p) => p.gallery.map((g) => g.src)),
    ];
    for (const src of srcs) {
      expect(IMAGE_DIMENSIONS[src], src).toBeDefined();
    }
  });
});
