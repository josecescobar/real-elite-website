import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { resetSalesStore } from '@/lib/sales/store';

const KEY = 'test-admin-tools-key';

beforeEach(() => {
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.GROKBOT_API_KEY;
  process.env.ADMIN_TOOLS_KEY = KEY;
  resetSalesStore();
});

afterEach(() => {
  delete process.env.ADMIN_TOOLS_KEY;
  resetSalesStore();
});

describe('GET /api/sales/leads admin key transport', () => {
  it('returns 401 when the only credential is ?key=', async () => {
    const { GET } = await import('./route');
    const res = await GET(
      new Request(`http://localhost/api/sales/leads?bucket=all&key=${encodeURIComponent(KEY)}`)
    );
    expect(res.status).toBe(401);
  });

  it('returns 401 for a lead detail request that only has ?key=', async () => {
    const { GET } = await import('./[id]/route');
    const res = await GET(
      new Request(`http://localhost/api/sales/leads/lead_1?key=${encodeURIComponent(KEY)}`),
      { params: Promise.resolve({ id: 'lead_1' }) }
    );
    expect(res.status).toBe(401);
  });

  it('accepts Authorization: Bearer and ignores a query-string key', async () => {
    const { GET } = await import('./route');
    const res = await GET(
      new Request(`http://localhost/api/sales/leads?bucket=all&key=not-the-real-key`, {
        headers: { authorization: `Bearer ${KEY}` },
      })
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.leads).toEqual([]);
  });

  it('accepts the x-admin-key header', async () => {
    const { GET } = await import('./route');
    const res = await GET(
      new Request('http://localhost/api/sales/leads?bucket=hot', {
        headers: { 'x-admin-key': KEY },
      })
    );
    expect(res.status).toBe(200);
  });
});
