import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import SalesCommandCenter from './SalesCommandCenter';

const STORAGE_KEY = 'realelite-admin-key';

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('SalesCommandCenter key handling', () => {
  it('clears a legacy localStorage key and keeps it in sessionStorage only', async () => {
    localStorage.setItem(STORAGE_KEY, 'legacy-admin-key');
    render(<SalesCommandCenter />);
    await waitFor(() => {
      expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    });
    expect(sessionStorage.getItem(STORAGE_KEY)).toBe('legacy-admin-key');
  });

  it('requests leads with Authorization Bearer and never a ?key= URL', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ leads: [] }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<SalesCommandCenter />);
    fireEvent.change(screen.getByPlaceholderText('Access key'), {
      target: { value: 'header-only-key' },
    });
    const form = screen.getByPlaceholderText('Access key').closest('form');
    expect(form).toBeTruthy();
    fireEvent.submit(form!);

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(String(url)).not.toMatch(/[?&]key=/);
    expect(String(url)).toContain('bucket=');
    const headers = new Headers(init.headers);
    expect(headers.get('authorization')).toBe('Bearer header-only-key');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(STORAGE_KEY)).toBe('header-only-key');
  });
});
