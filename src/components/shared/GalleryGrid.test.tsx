import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import GalleryGrid from './GalleryGrid';

vi.mock('next/image', () => ({
  default: ({ src, alt, ...props }: { src: string; alt: string; [key: string]: unknown }) => (
    <img src={src} alt={alt} {...props} />
  ),
}));

// The real viewer (yet-another-react-lightbox) is lazy-loaded on first tap; stub
// it so the tests can assert what the grid hands it.
vi.mock('./PhotoViewer', () => ({
  default: ({ photos, index, onClose }: { photos: { alt: string }[]; index: number | null; onClose: () => void }) =>
    index === null ? null : (
      <div role="dialog" aria-label="Photo viewer">
        <p data-testid="viewer-alt">{photos[index].alt}</p>
        <p data-testid="viewer-count">{photos.length}</p>
        <button onClick={onClose}>Close photo viewer</button>
      </div>
    ),
}));

vi.mock('./Container', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@/lib/constants', () => ({
  GALLERY_IMAGES: [
    { src: '/img/roof1.jpg', alt: 'Roof project 1', category: 'Roofing' },
    { src: '/img/roof2.jpg', alt: 'Roof project 2', category: 'Roofing' },
    { src: '/img/deck1.jpg', alt: 'Deck project 1', category: 'Decks' },
    { src: '/img/siding1.jpg', alt: 'Siding project 1', category: 'Siding' },
  ],
}));

describe('GalleryGrid', () => {
  it('renders all images when "All" is selected (default)', () => {
    render(<GalleryGrid />);
    expect(screen.getAllByRole('img')).toHaveLength(4);
  });

  it('renders all category filter buttons', () => {
    render(<GalleryGrid />);
    expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Roofing' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Decks' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Siding' })).toBeInTheDocument();
  });

  it('filters to only Roofing images when Roofing is clicked', async () => {
    const user = userEvent.setup();
    render(<GalleryGrid />);

    await user.click(screen.getByRole('button', { name: 'Roofing' }));

    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(2);
    expect(images[0]).toHaveAttribute('alt', 'Roof project 1');
    expect(images[1]).toHaveAttribute('alt', 'Roof project 2');
  });

  it('filters to only Decks images when Decks is clicked', async () => {
    const user = userEvent.setup();
    render(<GalleryGrid />);

    await user.click(screen.getByRole('button', { name: 'Decks' }));

    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(1);
    expect(images[0]).toHaveAttribute('alt', 'Deck project 1');
  });

  it('shows all images again when "All" is clicked after filtering', async () => {
    const user = userEvent.setup();
    render(<GalleryGrid />);

    await user.click(screen.getByRole('button', { name: 'Roofing' }));
    expect(screen.getAllByRole('img')).toHaveLength(2);

    await user.click(screen.getByRole('button', { name: 'All' }));
    expect(screen.getAllByRole('img')).toHaveLength(4);
  });

  it('only offers category filters that have photos', () => {
    render(<GalleryGrid />);
    expect(screen.queryByRole('button', { name: 'Exterior' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Kitchens' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Basements' })).not.toBeInTheDocument();
  });

  it('sets aria-pressed on the active category button', async () => {
    const user = userEvent.setup();
    render(<GalleryGrid />);

    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Roofing' })).toHaveAttribute('aria-pressed', 'false');

    await user.click(screen.getByRole('button', { name: 'Roofing' }));

    expect(screen.getByRole('button', { name: 'Roofing' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
  });

  describe('photo viewer', () => {
    it('does not render the viewer until a photo is tapped', () => {
      render(<GalleryGrid />);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('keeps thumbnails as links to the photo (works with JS off)', () => {
      render(<GalleryGrid />);
      const link = screen.getByRole('link', { name: /Roof project 2/ });
      expect(link).toHaveAttribute('href', '/img/roof2.jpg');
      expect(screen.getByAltText('Roof project 2')).toBeInTheDocument();
    });

    it('opens the viewer at the tapped photo', async () => {
      const user = userEvent.setup();
      render(<GalleryGrid />);

      await user.click(screen.getByRole('link', { name: /Deck project 1/ }));

      expect(await screen.findByRole('dialog')).toBeInTheDocument();
      expect(screen.getByTestId('viewer-alt')).toHaveTextContent('Deck project 1');
      expect(screen.getByTestId('viewer-count')).toHaveTextContent('4');
    });

    it('opens from the keyboard (Enter on a focused thumbnail)', async () => {
      const user = userEvent.setup();
      render(<GalleryGrid />);

      await user.tab(); // first filter chip
      screen.getByRole('link', { name: /Siding project 1/ }).focus();
      await user.keyboard('{Enter}');

      expect(await screen.findByRole('dialog')).toBeInTheDocument();
      expect(screen.getByTestId('viewer-alt')).toHaveTextContent('Siding project 1');
    });

    it('opens at the right index within a filtered set and closes again', async () => {
      const user = userEvent.setup();
      render(<GalleryGrid />);

      await user.click(screen.getByRole('button', { name: 'Roofing' }));
      await user.click(screen.getByRole('link', { name: /Roof project 2/ }));

      expect(await screen.findByTestId('viewer-alt')).toHaveTextContent('Roof project 2');
      expect(screen.getByTestId('viewer-count')).toHaveTextContent('2');

      await user.click(screen.getByRole('button', { name: 'Close photo viewer' }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it.each([
      ['metaKey', { metaKey: true }],
      ['ctrlKey', { ctrlKey: true }],
      ['shiftKey', { shiftKey: true }],
      ['altKey', { altKey: true }],
    ])('does not intercept a %s click (browser opens it normally)', (_name, mods) => {
      render(<GalleryGrid />);
      const link = screen.getByRole('link', { name: /Deck project 1/ });
      const notPrevented = fireEvent.click(link, { button: 0, ...mods });
      expect(notPrevented).toBe(true); // default action not cancelled
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('does not intercept a non-primary button click', () => {
      render(<GalleryGrid />);
      const link = screen.getByRole('link', { name: /Deck project 1/ });
      expect(fireEvent.click(link, { button: 1 })).toBe(true);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('intercepts a plain primary click and opens the viewer', () => {
      render(<GalleryGrid />);
      const link = screen.getByRole('link', { name: /Deck project 1/ });
      expect(fireEvent.click(link, { button: 0 })).toBe(false); // preventDefault called
    });
  });
});
