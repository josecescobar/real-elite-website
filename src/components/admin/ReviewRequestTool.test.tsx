import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ReviewRequestTool from './ReviewRequestTool';
import { metadata as reviewRequestMetadata } from '@/app/review-request/page';

const STORAGE_KEY = 'realelite-admin-key';

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ReviewRequestTool key handling', () => {
  it('keeps /review-request noindex', () => {
    expect(reviewRequestMetadata.robots).toEqual({ index: false, follow: false });
  });

  it('clears a legacy localStorage key and keeps it in sessionStorage only', async () => {
    localStorage.setItem(STORAGE_KEY, 'legacy-admin-key');
    render(<ReviewRequestTool />);
    await waitFor(() => {
      expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    });
    expect(sessionStorage.getItem(STORAGE_KEY)).toBe('legacy-admin-key');
  });

  it('sends the key in the POST body and remembers it in sessionStorage', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ message: 'Review request sent.' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<ReviewRequestTool />);
    fireEvent.change(screen.getByLabelText('Access key'), { target: { value: 'body-key' } });
    fireEvent.change(screen.getByLabelText('Customer first name'), { target: { value: 'Sarah' } });
    fireEvent.change(screen.getByLabelText('Customer phone'), { target: { value: '6815550142' } });
    const form = screen.getByLabelText('Access key').closest('form');
    expect(form).toBeTruthy();
    fireEvent.submit(form!);

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(String(url)).toBe('/api/review-request');
    expect(String(url)).not.toMatch(/[?&]key=/);
    const body = JSON.parse(String(init.body));
    expect(body.key).toBe('body-key');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(STORAGE_KEY)).toBe('body-key');
  });
});
