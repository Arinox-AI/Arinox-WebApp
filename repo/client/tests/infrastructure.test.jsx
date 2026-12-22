import { describe, it, expect } from 'vitest';
import { infrastructure } from '../src/data/infrastructure.js';
import { nav, deployOptions } from '../src/data/site.js';
import { STATIC_ROUTES } from '../src/prerenderRoutes.js';

describe('Bundled infrastructure', () => {
  it('is offered with the deployment choices, not sold as a product', () => {
    const products = nav.find((i) => i.label === 'Products');
    expect(products.group.map((c) => c.to)).not.toContain('/infrastructure');
    expect(nav.find((i) => i.label === 'Infrastructure').to).toBe('/infrastructure');
    expect(deployOptions.some((d) => d.link?.to === '/infrastructure')).toBe(true);
    expect(STATIC_ROUTES).toContain('/infrastructure');
  });

  it('says we bundle the infrastructure with the agentic OS', () => {
    expect(infrastructure.lead).toMatch(/KOGO OS.*bundled/i);
  });

  it('keeps internal commercial terms off the public page', () => {
    expect(JSON.stringify(infrastructure)).not.toMatch(/price|pricing|discount|margin|referr|introduc/i);
  });
});
