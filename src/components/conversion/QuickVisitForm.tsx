'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { trackEvent } from '@/lib/analytics';
import { attributionPayload } from '@/lib/attribution';
import { smsConsentPayload } from '@/lib/sms-consent';
import SmsConsentField from '@/components/shared/SmsConsentField';
import TurnstileWidget, { turnstilePayload } from '@/components/shared/TurnstileWidget';
import PhoneLink from '@/components/analytics/PhoneLink';
import BookEstimateVisitButton from '@/components/booking/BookEstimateVisitButton';

const PROJECTS = [
  ['kitchens', 'Kitchen remodeling'], ['bathrooms', 'Bathroom remodeling'],
  ['basements', 'Basement finishing'], ['additions', 'Home addition'],
  ['decks', 'Decks & outdoor living'], ['remodeling', 'Whole-home remodeling'],
  ['roofing', 'Roofing'], ['siding', 'Siding'], ['stairs', 'Stairs'],
  ['paving', 'Paving'], ['other', 'Other project'],
];
const ALIASES: Record<string, string> = { kitchen: 'kitchens', bathroom: 'bathrooms', basement: 'basements', addition: 'additions', deck: 'decks', 'outdoor-living': 'decks', 'whole-home': 'remodeling', 'exterior-repairs': 'other', 'general-repairs': 'other', handyman: 'other' };

export default function QuickVisitForm({ initialService, message }: { initialService?: string; message?: string }) {
  const id = useId();
  const initial = initialService ? ALIASES[initialService] ?? initialService : '';
  const [service, setService] = useState(PROJECTS.some(([key]) => key === initial) ? initial : '');
  const [smsConsent, setSmsConsent] = useState(false);
  const [token, setToken] = useState('');
  const [reset, setReset] = useState(0);
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const locked = useRef(false);
  const successRef = useRef<HTMLDivElement>(null);

  // The form is swapped for the confirmation; without this focus drops to
  // <body> and a screen-reader user loses their place.
  useEffect(() => {
    if (success) successRef.current?.focus();
  }, [success]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current) return;
    locked.current = true;
    setPending(true);
    setError('');
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/estimate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          form: 'quick_visit', ...(message ? { message } : {}), fullName: data.get('fullName'), phone: data.get('phone'),
          zip: data.get('zip'), service: PROJECTS.find(([key]) => key === service)?.[1],
          website: data.get('website'), ...attributionPayload(),
          ...smsConsentPayload(smsConsent), ...turnstilePayload(token),
        }),
      });
      if (!response.ok) throw new Error('Unable to send your request. Please try again or call us.');
      setSuccess(true);
      trackEvent('generate_lead', { form: 'quick_visit' });
    } catch {
      setError('Unable to send your request. Please try again or call us.');
      setToken('');
      setReset((value) => value + 1);
      locked.current = false;
    } finally { setPending(false); }
  }

  return (
    <section aria-labelledby={`${id}-title`} className="rounded-lg bg-white p-6 text-navy-900 border border-charcoal-200 shadow-card">
      <h3 id={`${id}-title`} className="font-heading text-2xl font-bold">Request a free site visit</h3>
      <p className="mt-2 mb-5 text-sm">The first site visit is free. Tell us about your project.</p>
      {success ? <div ref={successRef} tabIndex={-1} role="status" className="focus:outline-none"><p>Your request has been received. A project lead will review it.</p><BookEstimateVisitButton onClick={() => trackEvent('post_lead_click', { action: 'booking' })} /><PhoneLink location="quick_visit_success" className="underline">Call Real Elite</PhoneLink></div> : (
        <form onSubmit={submit} className="space-y-4">
          {[
            { name: 'fullName', label: 'Name', type: 'text', autoComplete: 'name', maxLength: 100 },
            { name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel', maxLength: 30 },
            { name: 'zip', label: 'ZIP code', type: 'text', autoComplete: 'postal-code', maxLength: 10 },
          ].map((field) => <div key={field.name}><label htmlFor={`${id}-${field.name}`} className="block text-sm font-semibold mb-1">{field.label}</label><input {...field} id={`${id}-${field.name}`} required pattern={field.name === 'zip' ? '[0-9]{5}(-[0-9]{4})?' : undefined} inputMode={field.name === 'zip' ? 'numeric' : undefined} className="w-full rounded border border-charcoal-300 p-3 focus-ring" /></div>)}
          <div><label htmlFor={`${id}-service`} className="block text-sm font-semibold mb-1">Project type</label><select id={`${id}-service`} name="service" required value={service} onChange={(event) => setService(event.target.value)} className="w-full rounded border border-charcoal-300 p-3 focus-ring"><option value="">Choose your project</option>{PROJECTS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></div>
          <div aria-hidden="true" className="hidden"><label htmlFor={`${id}-website`}>Website</label><input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" /></div>
          <SmsConsentField id={`${id}-sms`} checked={smsConsent} onChange={setSmsConsent} />
          <TurnstileWidget onToken={setToken} resetSignal={reset} />
          {error && <p role="alert" className="text-red-700">{error}</p>}
          <button type="submit" disabled={pending} className="w-full rounded bg-brand-red px-4 py-3 text-white font-bold focus-ring disabled:opacity-60">{pending ? 'Sending…' : 'Request a free visit'}</button>
          <Link href="/estimate" className="block text-sm underline">Prefer to share more details?</Link>
        </form>
      )}
    </section>
  );
}
