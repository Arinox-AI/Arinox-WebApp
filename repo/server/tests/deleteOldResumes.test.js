import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

const { run, threeMonthsAgo } = createRequire(import.meta.url)('../scripts/delete-old-resumes.cjs');
const now = new Date('2026-12-22T10:00:00Z');

const fake = () => {
  const files = Array.from({ length: 230 }, (_, i) => ({ id: String(i), name: `${String(i).padStart(3, '0')}.pdf`, created_at: i < 120 ? '2026-09-01T00:00:00Z' : '2026-12-01T00:00:00Z' }));
  const removed = []; const cleared = [];
  return {
    removed, cleared,
    storage: { from: () => ({
      list: async (_p, { limit, offset }) => ({ data: files.slice(offset, offset + limit), error: null }),
      remove: async (names) => { removed.push(...names); return { data: names.map((name) => ({ name })), error: null }; },
    }) },
    from: () => ({ update: () => ({ in: async (_c, names) => { cleared.push(...names); return { data: null, error: null }; } }) }),
  };
};

describe('deleting old résumés', () => {
  it('only lists them unless told to delete', async () => {
    const db = fake();
    expect(await run(db, { now, log: () => {} })).toEqual({ found: 120, deleted: 0 });
    expect(db.removed).toHaveLength(0);
  });
  it('deletes every old file, across pages, and leaves recent ones', async () => {
    const db = fake();
    expect(await run(db, { now, remove: true, log: () => {} })).toEqual({ found: 120, deleted: 120 });
    expect(db.removed.every((n) => Number(n.slice(0, 3)) < 120)).toBe(true);
    expect(db.cleared).toEqual(db.removed);
  });
  it('counts three calendar months back', () => {
    expect(threeMonthsAgo(now).toISOString().slice(0, 10)).toBe('2026-09-22');
    expect(threeMonthsAgo(new Date('2026-05-31T00:00:00Z')).toISOString().slice(0, 10)).toBe('2026-02-28');
  });
});
