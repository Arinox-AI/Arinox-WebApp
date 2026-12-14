import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const policy = readFileSync(new URL('../../client/public/.well-known/mta-sts.txt', import.meta.url), 'utf8');
const lines = policy.trim().split('\n');
const patterns = lines.filter((l) => l.startsWith('mx: ')).map((l) => l.slice(4));

// Same matching rule as RFC 8461: "*." covers exactly one extra label.
const allowed = (host) =>
  patterns.some((p) => (p.startsWith('*.') ? host.slice(host.indexOf('.') + 1) === p.slice(2) : host === p));

describe('MTA-STS policy', () => {
  it('is a valid STSv1 policy', () => {
    expect(lines[0]).toBe('version: STSv1');
    expect(policy).toMatch(/^mode: (testing|enforce|none)$/m);
    expect(policy).toMatch(/^max_age: \d+$/m);
  });

  // arinox.ai MX records (Google Workspace). Update both if mail moves.
  it('covers every mail server for arinox.ai', () => {
    for (const host of ['', 'alt1.', 'alt2.', 'alt3.', 'alt4.'].map((s) => `${s}aspmx.l.google.com`)) {
      expect(allowed(host), host).toBe(true);
    }
  });
});
