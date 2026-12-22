import { expect, it } from 'vitest';
import { powerUseCases } from '../src/data/commandcore.js';
import { getIndustry } from '../src/data/industryProfiles.js';

it('each sector on Home opens an industry page that exists', () => {
  expect(powerUseCases).toHaveLength(4);
  powerUseCases.forEach((s) => expect(getIndustry(s.to?.replace('/industry/', '')), s.sector).toBeTruthy());
});
