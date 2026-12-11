// The Nav and Footer read the light data/industryMenu.js so the site shell
// does not pull the case-study data set into the entry bundle. That list
// must stay in step with the industries the pages render.
import { describe, it, expect } from 'vitest';
import { industryMenu } from '../src/data/industryMenu.js';
import { industryList } from '../src/data/industryProfiles.js';

describe('industry menu', () => {
  it('lists the same industries, in the same order, with the same labels', () => {
    expect(industryMenu.map((m) => [m.id, m.label])).toEqual(industryList.map((s) => [s.id, s.label]));
  });

  it('gives every industry a menu note and an icon', () => {
    for (const m of industryMenu) {
      expect(m.line, m.id).toBeTruthy();
      expect(m.icon, m.id).toBeTruthy();
    }
    for (const s of industryList) {
      expect(s.line, s.id).toBeTruthy();
      expect(s.icon, s.id).toBeTruthy();
    }
  });
});
