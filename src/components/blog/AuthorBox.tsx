import Image from 'next/image';
import { ShieldCheck } from 'lucide-react';
import { OWNER } from '@/lib/constants';

/**
 * Author box. Family-run by brothers Jose and Miguel; Miguel is a Purple Heart veteran.
 * Reads OWNER.portrait from constants — drop a real portrait at
 * /public/images/team/owner.jpg and update OWNER.portrait to that path
 * to swap in the real photo across every guide article.
 */
type Props = {
  authorName: string;
};

export default function AuthorBox({ authorName }: Props) {
  const hasPortrait = Boolean(OWNER.portrait);

  return (
    <aside className="mt-12 bg-steel-50 border-t-4 border-brand-red rounded-lg p-6 sm:p-7 flex items-start gap-5">
      <div
        className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-white shadow-sm flex-shrink-0 ${
          hasPortrait ? '' : 'ring-2 ring-brand-red/20'
        }`}
      >
        <Image
          src={OWNER.portrait ?? '/images/logo.png'}
          alt={authorName}
          fill
          sizes="80px"
          className={hasPortrait ? 'object-cover' : 'object-contain p-2'}
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[0.65rem] uppercase tracking-[0.18em] font-semibold text-brand-red mb-1">
          About the author
        </p>
        <h3 className="font-heading text-lg sm:text-xl font-extrabold text-navy-800 mb-2">
          {authorName}
        </h3>
        <p className="text-charcoal-600 text-sm leading-relaxed">

                Family-run by brothers Jose and Miguel. Miguel is a U.S. military veteran and Purple Heart recipient. Real Elite Contracting builds premium remodels and high-end exteriors across the Eastern Panhandle WV, Frederick MD, Winchester VA, and Loudoun County markets. These guides introduce planning topics to discuss for your own project.
              </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.65rem] uppercase tracking-[0.15em] font-semibold text-charcoal-500">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-red" />
            VA Class A HIC · WV062432
          </span>
          <span>Family-Run</span>
          <span>WV · MD · VA</span>
        </div>
      </div>
    </aside>
  );
}
