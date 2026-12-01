import Image from 'next/image';
import type { FallbackPhoto } from '@/lib/proof-fallback';

/**
 * One real Real Elite job photo on a service+city page that has no photo of
 * its own. The caption says where the job actually was, from the photo's
 * location record (src/lib/proof-fallback.ts). It never names this page's
 * town unless the record does. Renders nothing when there is no real photo
 * of the service.
 */
export default function ProofFallbackPhoto({ photo }: { photo: FallbackPhoto | null }) {
  if (!photo) return null;

  return (
    <figure
      data-proof-fallback-photo=""
      className="max-w-2xl overflow-hidden rounded-md bg-white shadow-sm"
    >
      <div className="relative aspect-[4/3]">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes="(max-width: 768px) 100vw, 672px"
          className="object-cover"
        />
      </div>
      <figcaption className="px-4 py-3 leading-snug">
        <span data-proof-fallback-caption="" className="block text-sm font-semibold text-navy-800">
          {photo.caption}
        </span>
        <span className="mt-1 block text-sm text-charcoal-600">{photo.alt}</span>
      </figcaption>
    </figure>
  );
}
