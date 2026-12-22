// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cookieTable } from '../src/data/cookies.js';
import { DONE_KEY, hasCompletedIntake, markIntakeDone } from '../src/components/pricing/wizardLogic';

const read = (p) => readFileSync(resolve(__dirname, '..', p), 'utf8');

describe('privacy promises match the code', () => {
  beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });

  it('remembers a finished roadmap for the visit only', () => {
    localStorage.setItem(DONE_KEY, '1');
    expect(hasCompletedIntake()).toBe(false);
    expect(localStorage.getItem(DONE_KEY)).toBeNull();
    markIntakeDone();
    expect(hasCompletedIntake()).toBe(true);
    expect(localStorage.length).toBe(0);
  });

  it('marks the roadmap as sent and keeps the enquiry number out of analytics', () => {
    const src = read('src/components/site/ClientIntake.jsx');
    expect(src).toMatch(/markIntakeDone\(\)/);
    expect(src).not.toMatch(/track\([^)]*\bid:/);
  });

  it('lists every storage item and names who receives data', () => {
    const names = cookieTable.rows.map((r) => r[0]).join(' ');
    ['arinox-intake-done', 'arinox-reloaded-at', 'arinox.attribution'].forEach((k) => expect(names).toContain(k));
    const page = read('src/pages/Privacy.jsx');
    ['Google Calendar', 'Cloudflare', 'YouTube', 'Google ad click ID', 'guests'].forEach((k) => expect(page).toContain(k));
  });
});
