import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { resetSalesStore } from '@/lib/sales/store';

const KEY = 'test-grokbot-key-value';

beforeEach(() => {
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.ADMIN_TOOLS_KEY;
  process.env.GROKBOT_API_KEY = KEY;
  resetSalesStore();
});

afterEach(() => {
  delete process.env.GROKBOT_API_KEY;
  resetSalesStore();
});

describe('GET /api/agents/grokbot/tasks/[taskId]', () => {
  it('returns 401 when the only credential is ?key=', async () => {
    const { GET } = await import('./route');
    const res = await GET(
      new Request(`http://localhost/api/agents/grokbot/tasks/task_1?key=${encodeURIComponent(KEY)}`),
      { params: Promise.resolve({ taskId: 'task_1' }) }
    );
    expect(res.status).toBe(401);
  });
});
