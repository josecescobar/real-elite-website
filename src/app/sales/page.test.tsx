import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import SalesCommandPage, { metadata } from './page';

const secret = 'query-string-admin-key-should-not-render';

function treeIncludes(node: ReactNode, needle: string): boolean {
  if (typeof node === 'string' || typeof node === 'number') return String(node).includes(needle);
  if (Array.isArray(node)) return node.some((child) => treeIncludes(child, needle));
  if (!isValidElement(node)) return false;
  const props = (node as ReactElement<Record<string, unknown>>).props;
  return Object.values(props).some((value) => {
    if (typeof value === 'string' || typeof value === 'number') return String(value).includes(needle);
    return treeIncludes(value as ReactNode, needle);
  });
}

describe('/sales', () => {
  it('stays noindex', () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });

  it('does not embed a query-string access key in the page', async () => {
    const element = await SalesCommandPage({
      searchParams: Promise.resolve({ key: secret, bucket: 'hot' }) as Promise<{
        bucket?: string;
        key?: string;
      }>,
    });
    expect(treeIncludes(element, secret)).toBe(false);
    expect(treeIncludes(element, '?key=')).toBe(false);
  });
});
