import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import ProjectGalleryGrid from './ProjectGalleryGrid';

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

vi.mock('@/components/shared/PhotoViewer', () => ({
  default: ({ index }: { index: number | null }) =>
    index === null ? null : <div role="dialog">viewer {index}</div>,
}));

const images = [
  { src: '/a.jpg', alt: 'Photo A' },
  { src: '/b.jpg', alt: 'Photo B' },
];

describe('ProjectGalleryGrid', () => {
  it('opens the viewer on a plain click', async () => {
    render(<ProjectGalleryGrid images={images} />);
    const link = screen.getByRole('link', { name: /Photo B/ });
    expect(fireEvent.click(link, { button: 0 })).toBe(false);
    expect(await screen.findByRole('dialog')).toHaveTextContent('viewer 1');
  });

  it.each([
    ['metaKey', { metaKey: true }],
    ['ctrlKey', { ctrlKey: true }],
    ['shiftKey', { shiftKey: true }],
    ['altKey', { altKey: true }],
    ['middle button', { button: 1 }],
  ])('leaves a %s click to the browser', (_n, init) => {
    render(<ProjectGalleryGrid images={images} />);
    const link = screen.getByRole('link', { name: /Photo A/ });
    expect(fireEvent.click(link, init)).toBe(true);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
