import { ratingLabel } from '@/lib/social-proof';
import Container from '@/components/shared/Container';

export const TrustBar = () => {
  const rating = ratingLabel();
  const stats = [
    { number: 'Class A', label: 'Virginia · HIC' },
    { number: 'WV062432', label: 'WV Contractor License' },
    { number: 'Brothers', label: 'Jose & Miguel' },
    rating ?? { number: 'Residential', label: 'Remodeling' },
    { number: 'Loudoun', label: 'Design-Build' },
  ];

  return (
    <section className="bg-white border-b border-charcoal-100">
      <Container size="wide" className="py-10 sm:py-12">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-8 divide-x divide-charcoal-100">
          {stats.map((stat, idx) => (
            <div
              key={stat.label}
              className={`text-center ${idx === 0 ? 'pl-0' : 'pl-6'}`}
            >
              <div className="font-heading text-3xl sm:text-4xl font-extrabold text-navy-800 tracking-tight leading-none">
                {stat.number}
              </div>
              <div className="text-charcoal-500 text-[0.65rem] sm:text-xs mt-2 tracking-[0.15em] uppercase font-semibold">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default TrustBar;
