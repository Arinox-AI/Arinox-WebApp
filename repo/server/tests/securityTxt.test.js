import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const txt = readFileSync(new URL('../../client/public/.well-known/security.txt', import.meta.url), 'utf8');

describe('security.txt', () => {
  it('has a contact and the canonical URL', () => {
    expect(txt).toMatch(/^Contact: mailto:\S+@arinox\.ai$/m);
    expect(txt).toContain('Canonical: https://www.arinox.ai/.well-known/security.txt');
  });

  // Fails 30 days ahead, so the date is renewed before the file goes stale.
  it('is not close to expiring', () => {
    const expires = Date.parse(txt.match(/^Expires: (.+)$/m)[1]);
    expect(expires - Date.now()).toBeGreaterThan(30 * 24 * 60 * 60 * 1000);
  });
});
