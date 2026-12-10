import type { Metadata } from 'next';
import Container from '@/components/shared/Container';
import SectionHeader from '@/components/shared/SectionHeader';
import KitchenVisualizer from '@/components/kitchen-visualizer/KitchenVisualizer';
import { buildMetadata } from '@/lib/seo';
import { BUSINESS } from '@/lib/constants';

// Preview-only feature: kept out of search and the sitemap until it is approved.
export const metadata: Metadata = {
  ...buildMetadata({
    path: '/kitchen-visualizer',
    title: `Kitchen Visualizer | ${BUSINESS.name}`,
    description:
      'Try three finished kitchen looks, then swap cabinets, countertops, backsplash, hardware, flooring and wall paint on a drawn sample kitchen.',
  }),
  robots: { index: false, follow: false },
};

export default function KitchenVisualizerPage() {
  return (
    <>
      <section className="bg-navy-900 text-white pt-16 pb-12 md:pt-24 md:pb-16">
        <Container size="wide">
          <SectionHeader
            headingLevel={1}
            tone="light"
            eyebrow="Kitchen visualizer"
            title="See your new kitchen"
            subtitle="Pick a look, then change any part. Tap Today to see where it started."
          />
        </Container>
      </section>
      <section className="bg-white py-10 md:py-14">
        <Container size="wide">
          <KitchenVisualizer />
        </Container>
      </section>
    </>
  );
}
