// Testimonials render only when real quotes exist; none are shipped by default.
import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Testimonials } from '../src/components/site/Testimonials';
import { testimonials } from '../src/data/testimonials';

describe('testimonials', () => {
  it('renders nothing for an empty list', () => {
    expect(renderToString(<Testimonials items={[]} />)).toBe('');
  });

  it('every shipped entry has a company and a real quote', () => {
    testimonials.forEach((x) => [x.quote, x.company].forEach((v) => expect(v?.trim()).toBeTruthy()));
    expect(new Set(testimonials.map((x) => x.company)).size).toBe(testimonials.length);
  });

  it('renders an approved quote with attribution', () => {
    const html = renderToString(<Testimonials items={[{ quote: 'Q', name: 'N', role: 'R', company: 'C' }]} />);
    expect(html).toContain('blockquote');
    expect(html).toContain('N');
    expect(renderToString(<Testimonials items={[{ quote: 'Q', company: 'Acme' }]} />)).toContain('Acme');
  });
});
