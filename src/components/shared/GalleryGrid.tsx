'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import { GALLERY_IMAGES } from '@/lib/constants';
import Container from './Container';
import { usePhotoViewer } from './LazyPhotoViewer';
import { isPlainPrimaryClick } from './photo-viewer-types';

const CATEGORY_ORDER = ['Bathrooms', 'Decks', 'Roofing', 'Kitchens', 'Basements', 'Exterior', 'Siding', 'Remodeling', 'New Construction', 'Additions'];

// Only offer filters that have photos behind them — an empty category reads
// as "we don't do this" and invites padding the wall with photos that aren't ours.
const present = new Set(GALLERY_IMAGES.map((img) => img.category));
const CATEGORIES = [
  'All',
  ...CATEGORY_ORDER.filter((c) => present.has(c)),
  ...[...present].filter((c) => !CATEGORY_ORDER.includes(c)),
];

export default function GalleryGrid() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const filtered = useMemo(
    () =>
      selectedCategory === 'All'
        ? GALLERY_IMAGES
        : GALLERY_IMAGES.filter((img) => img.category === selectedCategory),
    [selectedCategory]
  );

  // Full-screen viewer: code loads on the first tap only (see LazyPhotoViewer).
  const { open, viewer } = usePhotoViewer(filtered);

  return (
    <>
      {/* Filter bar */}
      <section className="bg-white border-b border-charcoal-100 sticky top-[64px] lg:top-[72px] z-20">
        <Container size="wide" className="py-5">
          <div role="group" aria-label="Filter projects by category" className="chip-row">
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  aria-pressed={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-11 px-4 py-2 rounded-md text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-400 ${
                    isActive
                      ? 'bg-navy-800 text-white'
                      : 'bg-steel-50 text-navy-800 hover:bg-charcoal-100'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Grid */}
      <section className="bg-steel-50 py-12 md:py-16">
        <Container size="wide">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            {filtered.map((image, index) => (
              <a
                key={image.src}
                href={image.src}
                onClick={(e) => {
                  if (!isPlainPrimaryClick(e)) return; // let Cmd/Ctrl/Shift/middle-click open a new tab
                  e.preventDefault();
                  open(index);
                }}
                className="group relative block aspect-square overflow-hidden rounded-md bg-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-navy-400 cursor-zoom-in"
                aria-label={`Open project image: ${image.alt}`}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                  <div className="text-white text-left">
                    <p className="text-[0.65rem] uppercase tracking-[0.18em] font-semibold text-brand-red mb-1">
                      {image.category}
                    </p>
                    <p className="text-xs leading-snug line-clamp-2">{image.alt}</p>
                  </div>
                </div>
              </a>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <p className="text-charcoal-500">No projects in this category yet.</p>
            </div>
          )}
        </Container>
      </section>

      {viewer}
    </>
  );
}
