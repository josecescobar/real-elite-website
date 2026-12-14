'use client';

import { useState } from 'react';
import QuickVisitForm from '@/components/conversion/QuickVisitForm';
import { ArrowRight, Phone } from 'lucide-react';
import {
  DECK_MATERIALS,
  ELEVATION_OPTIONS,
  PRESET_SIZES,
  DECK_MIN_DIM,
  DECK_MAX_DIM,
  type DeckMaterialSlug,
  type ElevationValue,
} from '@/lib/deck-estimate';
import { BUSINESS } from '@/lib/constants';
import PhoneLink from '@/components/analytics/PhoneLink';

/**
 * Deck planner. It does not collect a lead and it does not show a price.
 * The written estimate stays on the existing estimate form and the free site visit.
 */
export default function DeckQuoteTool() {
  const [width, setWidth] = useState('');
  const [length, setLength] = useState('');
  const [elevation, setElevation] = useState<ElevationValue | ''>('');
  const [material, setMaterial] = useState<DeckMaterialSlug | ''>('');
  const [sizeError, setSizeError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [visitRequested, setVisitRequested] = useState(false);

  const w = parseInt(width, 10);
  const l = parseInt(length, 10);
  const area = Number.isFinite(w) && Number.isFinite(l) ? w * l : 0;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!Number.isFinite(w) || !Number.isFinite(l)) {
      setSizeError('Enter the deck width and length in feet.');
      setReady(false);
      setVisitRequested(false);
      return;
    }
    if (w < DECK_MIN_DIM || w > DECK_MAX_DIM || l < DECK_MIN_DIM || l > DECK_MAX_DIM) {
      setSizeError(`Each side should be between ${DECK_MIN_DIM} and ${DECK_MAX_DIM} feet.`);
      setReady(false);
      setVisitRequested(false);
      return;
    }
    if (!elevation) {
      setSizeError('Pick how high the deck sits.');
      setReady(false);
      setVisitRequested(false);
      return;
    }
    if (!material) {
      setSizeError('Pick a material.');
      setReady(false);
      setVisitRequested(false);
      return;
    }
    setSizeError(null);
    setReady(true);
  }

  const elevationLabel = ELEVATION_OPTIONS.find((option) => option.value === elevation)?.label;
  const materialLabel = DECK_MATERIALS.find((option) => option.slug === material)?.label;

  const planMessage = `Deck plan: ${w} × ${l} ft (${area} sq ft). Elevation: ${elevationLabel}. Material: ${materialLabel}.`;

  return (
    <>
    <form onSubmit={handleSubmit} noValidate className="bg-white rounded-lg shadow-card-elevated p-6 sm:p-8 md:p-10">
      <h2 className="font-heading text-2xl md:text-3xl font-extrabold text-navy-800 mb-2">
        Plan the deck.
      </h2>
      <p className="text-charcoal-600 text-sm mb-6">
        Choose a size and a material. This page does not show a price, and nothing is sent until
        you ask for a visit. The written estimate is free and confirmed on a site visit.
      </p>

      <div className="flex flex-wrap gap-2 mb-5">
        {PRESET_SIZES.map((size) => {
          const active = w === size.w && l === size.l;
          return (
            <button
              key={`${size.w}x${size.l}`}
              type="button"
              onClick={() => {
                setWidth(String(size.w));
                setLength(String(size.l));
                setReady(false);
                setVisitRequested(false);
                if (sizeError) setSizeError(null);
              }}
              aria-pressed={active}
              className={`px-3.5 py-2 rounded-md text-sm font-semibold border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-400 ${
                active
                  ? 'border-navy-800 bg-navy-800 text-white'
                  : 'border-charcoal-200 text-navy-800 hover:border-navy-400'
              }`}
            >
              {size.w} × {size.l}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="dq-width" className="block text-sm font-semibold text-navy-800 mb-2">
            Width (ft)
          </label>
          <input
            id="dq-width"
            type="text"
            inputMode="numeric"
            maxLength={2}
            placeholder="12"
            value={width}
            onChange={(e) => {
              setWidth(e.target.value.replace(/\D/g, ''));
              setReady(false);
              setVisitRequested(false);
              if (sizeError) setSizeError(null);
            }}
            className="w-full px-4 py-3 border-2 border-charcoal-200 hover:border-charcoal-300 rounded-md bg-white text-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-400 focus:border-navy-400 transition-colors"
          />
        </div>
        <div>
          <label htmlFor="dq-length" className="block text-sm font-semibold text-navy-800 mb-2">
            Length (ft)
          </label>
          <input
            id="dq-length"
            type="text"
            inputMode="numeric"
            maxLength={2}
            placeholder="16"
            value={length}
            onChange={(e) => {
              setLength(e.target.value.replace(/\D/g, ''));
              setReady(false);
              setVisitRequested(false);
              if (sizeError) setSizeError(null);
            }}
            className="w-full px-4 py-3 border-2 border-charcoal-200 hover:border-charcoal-300 rounded-md bg-white text-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-400 focus:border-navy-400 transition-colors"
          />
        </div>
      </div>
      {area > 0 && (
        <p className="text-charcoal-600 text-sm mt-2.5 font-semibold">
          Deck size: {area.toLocaleString()} sq ft
        </p>
      )}

      <div className="mt-6">
        <p className="text-sm font-semibold text-navy-800 mb-2">How high does it sit?</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {ELEVATION_OPTIONS.map((option) => {
            const selected = elevation === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setElevation(option.value);
                  setReady(false);
                  setVisitRequested(false);
                  if (sizeError) setSizeError(null);
                }}
                aria-pressed={selected}
                className={`px-4 py-3 rounded-md text-sm text-left border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-400 ${
                  selected
                    ? 'border-navy-800 bg-navy-800 text-white'
                    : 'border-charcoal-200 text-navy-800 hover:border-navy-400'
                }`}
              >
                <span className="block font-semibold">{option.label}</span>
                <span className="block text-xs opacity-80 mt-0.5">{option.hint}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        <p className="text-sm font-semibold text-navy-800 mb-2">Material</p>
        <div className="space-y-2.5">
          {DECK_MATERIALS.map((option) => {
            const selected = material === option.slug;
            return (
              <button
                key={option.slug}
                type="button"
                onClick={() => {
                  setMaterial(option.slug);
                  setReady(false);
                  setVisitRequested(false);
                  if (sizeError) setSizeError(null);
                }}
                aria-pressed={selected}
                className={`w-full text-left rounded-md border-2 p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-400 ${
                  selected ? 'border-navy-800 bg-navy-50' : 'border-charcoal-200 hover:border-navy-400'
                }`}
              >
                <span className="font-heading text-base font-bold text-navy-800">{option.label}</span>
                <span className="block text-sm text-charcoal-600 mt-1">{option.blurb}</span>
              </button>
            );
          })}
        </div>
      </div>

      {sizeError && (
        <p role="alert" className="text-brand-red text-sm mt-4">
          {sizeError}
        </p>
      )}

      <button
        type="submit"
        className="mt-8 inline-flex items-center gap-2 bg-brand-red text-white px-7 py-3.5 rounded-md font-bold text-sm hover:bg-brand-red-dark transition-colors shadow-lg shadow-brand-red/20 focus-ring"
      >
        Review my choices
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </button>

      {ready && (
        <div className="mt-6 rounded-lg border-2 border-navy-800 px-5 py-6" role="status">
          <p className="font-heading text-lg font-bold text-navy-800">
            {area.toLocaleString()} sq ft · {elevationLabel} · {materialLabel}
          </p>
          <p className="text-charcoal-600 text-sm mt-2 leading-relaxed">
            No price is shown here. The written estimate is free and confirmed on a site visit
            across West Virginia, Virginia, Maryland, and Pennsylvania.
          </p>
          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => setVisitRequested(true)}
              className="inline-flex items-center justify-center gap-2 bg-navy-800 text-white px-5 py-3 rounded-md font-bold text-sm hover:bg-navy-900 transition-colors focus-ring"
            >
              Send my deck plan and book a free visit
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <PhoneLink
              location="deck_planner_summary"
              className="inline-flex items-center justify-center gap-2 border border-navy-800 text-navy-800 px-5 py-3 rounded-md font-bold text-sm hover:bg-navy-50 transition-colors focus-ring"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              Call {BUSINESS.phone}
            </PhoneLink>
          </div>
        </div>
      )}
    </form>
    {ready && visitRequested && (
      <div className="mt-6">
        <QuickVisitForm key={planMessage} initialService="decks" message={planMessage} />
      </div>
    )}
    </>
  );
}
