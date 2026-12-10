'use client';

/**
 * Full-screen swipeable photo viewer (yet-another-react-lightbox).
 *
 * This module is only ever loaded through `LazyPhotoViewer` (next/dynamic,
 * ssr:false) the first time a visitor taps a photo, so none of this code or its
 * CSS is part of a page's initial JS.
 */
import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import Captions from 'yet-another-react-lightbox/plugins/captions';
import Counter from 'yet-another-react-lightbox/plugins/counter';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/captions.css';
import 'yet-another-react-lightbox/plugins/counter.css';
import { IMAGE_DIMENSIONS } from '@/lib/image-dimensions';
import type { ViewerPhoto } from './photo-viewer-types';

// Must be sizes allowed by next.config.ts (images.deviceSizes) and quality 75.
const SRCSET_WIDTHS = [640, 1080, 1920];
const QUALITY = 75;
function optimizedUrl(src: string, width: number): string {
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${QUALITY}`;
}

function dimensionsOf(photo: ViewerPhoto): { width: number; height: number } | null {
  const known = IMAGE_DIMENSIONS[photo.src];
  const width = photo.width ?? known?.width;
  const height = photo.height ?? known?.height;
  return width && height ? { width, height } : null;
}

/**
 * The Zoom plugin trusts slide width/height for pan limits, so they must be the
 * photo's real size (portrait photos exist). Unknown size: omit rather than guess.
 */
export function toSlide(photo: ViewerPhoto) {
  const base = {
    src: optimizedUrl(photo.src, 1080),
    alt: photo.alt,
    // Category goes in the bottom caption, not the top-left title slot, so it
    // never collides with the photo counter (which renders top-left).
    description: photo.category ? `${photo.category} · ${photo.alt}` : photo.alt,
  };
  const dims = dimensionsOf(photo);
  if (!dims) return base;
  return {
    ...base,
    width: dims.width,
    height: dims.height,
    srcSet: SRCSET_WIDTHS.map((w) => ({
      src: optimizedUrl(photo.src, w),
      width: w,
      height: Math.round((w * dims.height) / dims.width),
    })),
  };
}

export type PhotoViewerProps = {
  photos: ViewerPhoto[];
  /** Index of the open photo, or null when closed. */
  index: number | null;
  onClose: () => void;
};

export default function PhotoViewer({ photos, index, onClose }: PhotoViewerProps) {
  return (
    <Lightbox
      open={index !== null}
      index={index ?? 0}
      close={onClose}
      slides={photos.map(toSlide)}
      plugins={[Zoom, Captions, Counter]}
      zoom={{ maxZoomPixelRatio: 3, scrollToZoom: true }}
      captions={{ descriptionTextAlign: 'center' }}
      carousel={{ finite: false, preload: 2 }}
      controller={{ closeOnBackdropClick: true }}
      styles={{ container: { backgroundColor: 'rgba(5, 10, 24, 0.96)' } }}
      labels={{ Close: 'Close photo viewer' }}
    />
  );
}
