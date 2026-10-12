import { Suspense } from 'react';
import Container from '@/components/shared/Container';
import SectionHeader from '@/components/shared/SectionHeader';
import AssurancesBand from '@/components/home/AssurancesBand';
import GalleryGrid from '@/components/shared/GalleryGrid';
import LuxuryGallery from '@/components/consultation/LuxuryGallery';
import ProjectCard from '@/components/projects/ProjectCard';
import { ProjectFilterChips, ProjectFilterFallback } from '@/components/projects/ProjectFilters';
import { buildMetadata } from '@/lib/seo';
import { BUSINESS, SERVICES } from '@/lib/constants';
import { getAllProjects, resolveCity } from '@/lib/projects';

export const metadata = buildMetadata({
  path: '/projects',
  title: `Our Projects | ${BUSINESS.name}`,
  description:
    'Explore remodeling and exterior photography. Detailed case studies are published after project facts and permissions are confirmed.',
  keywords: ['contractor projects', 'before and after', 'remodeling portfolio', 'Eastern Panhandle'],
});

const SERVICE_LABEL = new Map<string, string>(SERVICES.map((s) => [s.slug, s.title]));

export default function ProjectsPage() {
  // Query filters run in the browser so this index can be prerendered.
  // Reading searchParams here forced a private, no-store response.
  const projects = getAllProjects();

  // Facets that actually have at least one project — never an empty filter.
  const serviceFacets = [...new Set(projects.map((p) => p.service))];
  const cityFacets = [...new Set(projects.map((p) => p.citySlug))];
  const serviceOptions = serviceFacets.map((slug) => ({
    slug,
    label: SERVICE_LABEL.get(slug) ?? slug,
  }));
  const cityOptions = cityFacets.map((slug) => {
    const city = resolveCity(slug);
    return { slug, label: city ? `${city.city}, ${city.state}` : slug };
  });

  const hasFilters = serviceFacets.length > 1 || cityFacets.length > 1;

  return (
    <>
      <section className="bg-navy-900 text-white py-20 md:py-28">
        <Container size="wide">
          <SectionHeader
            eyebrow="Our Work"
            title="Projects"
            subtitle="Real homes across the Eastern Panhandle and beyond — the work itself, start to finish."
            tone="light"
            headingLevel={1}
          />
        </Container>
      </section>

      <section className="bg-white py-16 md:py-24">
        <Container size="wide">
          {hasFilters && (
            <Suspense
              fallback={<ProjectFilterFallback services={serviceOptions} cities={cityOptions} />}
            >
              <ProjectFilterChips services={serviceOptions} cities={cityOptions} />
            </Suspense>
          )}

          {projects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {projects.map((project) => (
                <div
                  key={project.slug}
                  data-project-services={[project.service, ...(project.secondaryServices ?? [])].join(' ')}
                  data-project-city={project.citySlug}
                >
                  <ProjectCard project={project} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-charcoal-600 text-lg">Detailed case studies will appear after project facts and publication permissions are confirmed.</p>
          )}
        </Container>
      </section>

      {/* Recent Work — the full photo wall. The case studies above are the
          stories; this is every job-site photo, filterable by category. */}
      <section className="bg-white pt-4 pb-10 md:pb-14">
        <Container size="wide">
          <SectionHeader
            eyebrow="Recent Work"
            title="The photo wall"
            subtitle="Job-site photography from across the WV–MD–VA region — filter by category, click any image to view full-size."
          />
        </Container>
      </section>
      <GalleryGrid />

      {/* Stock photography, labeled as inspiration. It stays below the photo
          wall so nothing here reads as a Real Elite project. */}
      <LuxuryGallery
        title="Design inspiration"
        subtitle="Kitchen, bath, and lower-level ideas we can build for you. These images are inspiration, not Real Elite project photographs."
      />

      <AssurancesBand />
    </>
  );
}

