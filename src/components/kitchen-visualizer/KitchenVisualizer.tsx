'use client';

import { useState } from 'react';
import PhoneLink from '@/components/analytics/PhoneLink';
import Link from 'next/link';
import QuickVisitForm from '@/components/conversion/QuickVisitForm';
import BookEstimateVisitButton from '@/components/booking/BookEstimateVisitButton';
import { bookingUrlFromEnv, parseBookingUrl } from '@/lib/booking';
import KitchenDrawing from './KitchenDrawing';
import {
  BEFORE,
  LOOKS,
  PART_GROUPS,
  buildSummary,
  chipsFor,
  finishOf,
  findLook,
  lookSubtitle,
  lookTitle,
  themeVars,
  type Look,
  type PartKey,
  type Selection,
} from '@/lib/kitchen-visualizer';

export const COPY_LABEL = 'Copy my picks';
export const SEND_PICKS_LABEL = 'Send my picks and book a free visit';

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-brand-red';

export default function KitchenVisualizer() {
  const [look, setLook] = useState<Look>(LOOKS[0]);
  const [picks, setPicks] = useState<Selection>(LOOKS[0].picks);
  const [showBefore, setShowBefore] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'blocked'>('idle');
  const [visitRequested, setVisitRequested] = useState(false);

  const shown = showBefore ? BEFORE : picks;
  const summary = buildSummary(look, picks);
  const visitMessage = `Kitchen visualizer picks:\n${summary}`;

  function chooseLook(id: string) {
    const next = findLook(id);
    setLook(next);
    setPicks({ ...next.picks });
    setShowBefore(false);
    setCopyState('idle');
    setVisitRequested(false);
  }

  function choose(part: PartKey, id: string) {
    setPicks((current) => ({ ...current, [part]: id }));
    setShowBefore(false);
    setCopyState('idle');
    setVisitRequested(false);
  }

  function reset() {
    setPicks({ ...look.picks });
    setShowBefore(false);
    setCopyState('idle');
    setVisitRequested(false);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopyState('copied');
    } catch {
      setCopyState('blocked');
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] gap-8 lg:gap-10 items-start">
      <section aria-label="Kitchen preview" className="lg:sticky lg:top-24 z-[1] bg-white pb-2">
        <div className="rounded-xl bg-navy-900 p-2 sm:p-2.5">
          <KitchenDrawing vars={themeVars(shown)} knobs={shown.hw === 'knob'} />
        </div>
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className="font-heading text-xl sm:text-2xl text-navy-800" data-testid="look-title">
              {lookTitle(look, picks, showBefore)}
            </p>
            <p className="text-sm text-charcoal-500" data-testid="look-subtitle">
              {lookSubtitle(look, picks, showBefore)}
            </p>
          </div>
          <div role="group" aria-label="Before or after" className="inline-flex rounded-full border border-steel-200 bg-steel-50 p-[3px]">
            {([['Today', true], ['New look', false]] as const).map(([label, before]) => (
              <button
                key={label}
                type="button"
                aria-pressed={showBefore === before}
                onClick={() => setShowBefore(before)}
                className={`min-h-[38px] rounded-full px-4 text-sm font-semibold ${FOCUS} ${
                  showBefore === before ? 'bg-navy-900 text-white' : 'text-charcoal-500'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Choose finishes">
        <h2 className="font-heading text-xl text-navy-800 mb-3">Start from a look</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-6">
          {LOOKS.map((l) => (
            <button
              key={l.id}
              type="button"
              data-look={l.id}
              aria-pressed={l.id === look.id}
              onClick={() => chooseLook(l.id)}
              className={`rounded-lg border bg-white p-2 pb-2.5 text-left text-sm font-medium leading-tight text-navy-800 ${FOCUS} ${
                l.id === look.id ? 'border-brand-red ring-2 ring-inset ring-brand-red' : 'border-steel-200'
              }`}
            >
              <span className="mb-2 flex h-8 overflow-hidden rounded-md" aria-hidden="true">
                {(['up', 'lo', 'top', 'bs', 'hw'] as const).map((part) => (
                  <i key={part} className="flex-1" style={{ background: finishOf(part, l.picks[part]).color }} />
                ))}
              </span>
              {l.name}
              <small className="mt-0.5 block text-[13px] font-normal text-charcoal-500">{l.tier}</small>
            </button>
          ))}
        </div>

        <h2 className="font-heading text-xl text-navy-800 mb-1">Make it yours</h2>
        <div>
          {PART_GROUPS.map((group) => (
            <div key={group.key} className="border-t border-steel-200 py-3">
              <h3 className="mb-2 flex justify-between gap-2 text-sm font-semibold text-navy-800">
                {group.label}
                <em className="not-italic font-normal text-charcoal-500 text-right">
                  {finishOf(group.key, picks[group.key]).name}
                </em>
              </h3>
              <div className="flex flex-wrap gap-2">
                {chipsFor(group).map(([id, finish]) => (
                  <button
                    key={id}
                    type="button"
                    title={finish.name}
                    aria-label={`${group.label}: ${finish.name}`}
                    aria-pressed={picks[group.key] === id}
                    onClick={() => choose(group.key, id)}
                    style={{ background: finish.color }}
                    className={`h-11 w-11 rounded-lg border border-black/20 ${FOCUS} ${
                      picks[group.key] === id ? 'outline outline-2 outline-offset-[3px] outline-brand-red' : ''
                    }`}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-2 rounded-xl border border-steel-200 bg-steel-50 p-4">
          <h2 className="font-heading text-xl text-navy-800 mb-1">Like it? Start with a free visit</h2>
          <p className="text-sm text-charcoal-500 mb-3">
            Estimate visits are always free. Send your picks with the quick visit form, or copy them, so we
            can bring samples of these finishes. Nothing is sent until you ask for a visit.
          </p>
          <pre
            data-testid="summary"
            className="mb-3 whitespace-pre-wrap rounded-lg border border-steel-200 bg-white p-3 font-body text-sm leading-relaxed text-charcoal-700"
          >
            {summary}
          </pre>
          <div className="flex flex-wrap items-center gap-2">
            {parseBookingUrl(bookingUrlFromEnv()) ? (
              <BookEstimateVisitButton />
            ) : (
              <Link
                href="/contact#estimate"
                className={`inline-flex min-h-[44px] items-center justify-center rounded-md bg-brand-red px-5 text-sm font-bold text-white shadow-lg shadow-brand-red/20 transition-colors hover:bg-brand-red-dark ${FOCUS}`}
              >
                Request a free estimate visit
              </Link>
            )}
            <button
              type="button"
              onClick={() => setVisitRequested(true)}
              className={`inline-flex min-h-[44px] items-center justify-center rounded-md bg-navy-800 px-5 text-sm font-bold text-white transition-colors hover:bg-navy-900 ${FOCUS}`}
            >
              {SEND_PICKS_LABEL}
            </button>
            <button
              type="button"
              onClick={copy}
              className={`min-h-[44px] rounded-md border border-steel-200 bg-white px-4 text-sm font-semibold text-navy-800 ${FOCUS}`}
            >
              {COPY_LABEL}
            </button>
            <button
              type="button"
              onClick={reset}
              className={`min-h-[44px] rounded-md px-3 text-sm font-semibold text-charcoal-500 underline ${FOCUS}`}
            >
              Reset this look
            </button>
          </div>
          <p role="status" className="mt-2 min-h-[1.25rem] text-sm text-charcoal-500">
            {copyState === 'copied' ? 'Copied.' : null}
            {copyState === 'blocked' ? 'Copy is blocked here; select the text above instead.' : null}
          </p>
          {visitRequested && (
            <div className="my-4">
              <QuickVisitForm key={visitMessage} initialService="kitchens" message={visitMessage} />
            </div>
          )}
          <p className="text-sm text-charcoal-500">
            Prefer to talk it through? Call <PhoneLink location="kitchen_visualizer" className="underline">(681) 534-5515</PhoneLink>.
          </p>
        </div>

        <p className="mt-4 text-[13px] text-charcoal-500">
          A drawn sample kitchen, not a photo of a real job. The three looks are material kits from
          the Real Elite materials library; the extra chips are there to show the idea.
        </p>
      </section>
    </div>
  );
}
