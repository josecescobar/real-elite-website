import type { CSSProperties, ElementType, ReactNode } from 'react';

type RevealProps = {
  children: ReactNode;
  /** Element to render. Defaults to a div. */
  as?: ElementType;
  className?: string;
  /** Stagger step (0-6). Shifts the scroll range a little so siblings cascade. */
  index?: number;
};

/**
 * Gentle fade/rise-in as an element scrolls into view. Pure CSS (see `.reveal`
 * in globals.css): scroll-driven `animation-timeline: view()` behind an
 * `@supports` guard. This is a server component with no client JS, no
 * observer and no hidden-until-hydrated state, so content is fully visible
 * with JS off, in browsers without scroll timelines, and under
 * `prefers-reduced-motion`. Never wrap above-the-fold content or the LCP image.
 */
export default function Reveal({ children, as: Tag = 'div', className = '', index = 0 }: RevealProps) {
  const style = index > 0 ? ({ '--reveal-i': Math.min(index, 6) } as CSSProperties) : undefined;
  return (
    <Tag className={`reveal ${className}`.trim()} style={style}>
      {children}
    </Tag>
  );
}
