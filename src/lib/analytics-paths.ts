/** Internal tools that must not load GA4, Clarity, or GTM. */
const PRIVATE_TOOL_PATHS = ['/sales', '/review-request'] as const;

export function isAnalyticsExcludedPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const path = pathname.split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/';
  return PRIVATE_TOOL_PATHS.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}
