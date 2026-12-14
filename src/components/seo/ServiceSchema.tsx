import JsonLd from './JsonLd';
import { BUSINESS } from '@/lib/constants';

type Props = {
  serviceType: string;
  serviceTitle: string;
  serviceSlug: string;
  description: string;
  areaServed: string[];
};

/**
 * Per-service Service JSON-LD. Provides the schema.org Service entity
 * linked to the GeneralContractor in the global layout.
 */
export default function ServiceSchema({
  serviceType,
  serviceTitle,
  serviceSlug,
  description,
  areaServed,
}: Props) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: serviceTitle,
    serviceType,
    description,
    // Same @id as the sitewide GeneralContractor node in layout.tsx (and the
    // combo route), so the Service points at the one business entity instead
    // of declaring a second, anonymous contractor. Address lives on that node.
    provider: {
      '@type': 'GeneralContractor',
      '@id': `${BUSINESS.url}/#business`,
      name: BUSINESS.name,
      url: `${BUSINESS.url}/`,
      telephone: BUSINESS.phoneRaw,
    },
    areaServed: areaServed.map((a) => ({ '@type': 'Place', name: a })),
    url: `${BUSINESS.url}/services/${serviceSlug}`,
  };

  return <JsonLd schema={schema} />;
}
