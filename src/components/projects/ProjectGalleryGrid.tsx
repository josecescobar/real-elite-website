'use client';

import Image from 'next/image';
import { usePhotoViewer } from '@/components/shared/LazyPhotoViewer';
import { isPlainPrimaryClick } from '@/components/shared/photo-viewer-types';
import type { ProjectImage } from '@/lib/projects/types';

/**
 * "From the job site" photo grid on a project page. Tapping a photo opens the
 * shared full-screen viewer (code loads on first tap). Without JS each tile is
 * still a plain link to the photo.
 */
export default function ProjectGalleryGrid({ images }: { images: ProjectImage[] }) {
  const { open, viewer } = usePhotoViewer(images);

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {images.map((img, index) => (
          <a
            key={img.src}
            href={img.src}
            onClick={(e) => {
              if (!isPlainPrimaryClick(e)) return; // let Cmd/Ctrl/Shift/middle-click open a new tab
              e.preventDefault();
              open(index);
            }}
            aria-label={`Open project image: ${img.alt}`}
            className="relative block aspect-square overflow-hidden rounded-lg shadow-sm cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-navy-400"
          >
            <Image
              src={img.src}
              alt={img.alt}
              fill
              sizes="(max-width: 768px) 50vw, 30vw"
              className="object-cover"
            />
          </a>
        ))}
      </div>
      {viewer}
    </>
  );
}
