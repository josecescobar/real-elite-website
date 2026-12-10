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
import type { ViewerPhoto } from './photo-viewer-types';

// Must be sizes allowed by next.config.ts (images.deviceSizes) and quality 75.
const SRCSET_WIDTHS = [640, 1080, 1920];
const QUALITY = 75;
// Real pixel dimensions are not tracked per photo; the browser picks the width
// candidate from the srcset and learns the true size once the image loads.
const GUESS_ASPECT = 2 / 3;

function optimizedUrl(src: string, width: number): string {
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${QUALITY}`;
}

function toSlide(photo: ViewerPhoto) {
  return {
    src: optimizedUrl(photo.src, 1080),
    alt: photo.alt,
    title: photo.category,
    description: photo.alt,
    srcSet: SRCSET_WIDTHS.map((w) => ({
      src: optimizedUrl(photo.src, w),
      width: w,
      height: Math.round(w * GUESS_ASPECT),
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
      counter={{ container: { style: { top: 'unset', bottom: 0 } } }}
      carousel={{ finite: false, preload: 2 }}
      controller={{ closeOnBackdropClick: true }}
      styles={{ container: { backgroundColor: 'rgba(5, 10, 24, 0.96)' } }}
      labels={{ Close: 'Close photo viewer' }}
    />
  );
}
