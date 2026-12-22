// What search engines and AI assistants read: one description of the company, and links that stay in step.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { guides } from '../src/data/guides';
import { blogPosts } from '../src/data/blogPosts';
import { home } from '../src/data/site';
import { infrastructureFaq, productsFaq } from '../src/data/faqs';

const llms = readFileSync(new URL('../public/llms.txt', import.meta.url), 'utf8');

describe('answer-engine content', () => {
  it('guide links carry the titles of real posts', () => {
    for (const [slug, title] of Object.entries(guides)) expect(blogPosts.find((p) => p.slug === slug)?.title).toBe(title);
  });

  it('llms.txt opens with the company definition and carries the flagship and every answer', () => {
    expect(llms).toContain(`> ${home.definition}`);
    expect(llms).toContain('[KOGO OS]');
    for (const f of [...home.faq.items, ...infrastructureFaq.items, ...productsFaq.items]) expect(llms).toContain(f.q);
  });
});
