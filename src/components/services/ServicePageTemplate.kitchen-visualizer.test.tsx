import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('next/link', () => ({
  default: ({ children, ...props }: { children: React.ReactNode; [key: string]: unknown }) => (
    <a {...props}>{children}</a>
  ),
}));

vi.mock('next/image', () => ({
  default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} />,
}));

import ServicePageTemplate from './ServicePageTemplate';
import { SERVICE_DATA } from '@/lib/services-data';

describe('kitchen visualizer link on service pages', () => {
  it('links the kitchen remodeling page to the kitchen visualizer', async () => {
    render(await ServicePageTemplate({ data: SERVICE_DATA.kitchens }));
    const link = screen.getByRole('link', { name: /Try the kitchen visualizer/ });
    expect(link).toHaveAttribute('href', '/kitchen-visualizer');
  });

  it('does not show the visualizer link on other service pages', async () => {
    render(await ServicePageTemplate({ data: SERVICE_DATA.bathrooms }));
    expect(screen.queryByRole('link', { name: /kitchen visualizer/i })).not.toBeInTheDocument();
  });
});
