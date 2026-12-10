'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import type { ViewerPhoto } from './photo-viewer-types';

// The viewer (and its CSS) is a separate chunk fetched on the first tap only.
const PhotoViewer = dynamic(() => import('./PhotoViewer'), { ssr: false });

/**
 * Hook + element pair: `open(i)` on tap, render `viewer` once. Nothing from the
 * lightbox is requested until `open` is called for the first time.
 */
export function usePhotoViewer(photos: ViewerPhoto[]) {
  const [index, setIndex] = useState<number | null>(null);
  const [everOpened, setEverOpened] = useState(false);

  const open = (i: number) => {
    setEverOpened(true);
    setIndex(i);
  };

  const viewer = everOpened ? (
    <PhotoViewer photos={photos} index={index} onClose={() => setIndex(null)} />
  ) : null;

  return { open, viewer };
}
