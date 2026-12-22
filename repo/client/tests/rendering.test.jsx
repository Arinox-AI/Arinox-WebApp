// @vitest-environment jsdom
// Rendering + navigation smoke - the "clicking all the pages" layer. Every
// public route must render real content (not just import cleanly), header nav
// links must route, legacy URLs must redirect, and unknown URLs must land on
// the 404 page. Hermetic: axios + analytics are mocked, no network.
// When adding a page: add a route entry here (keeps this and the sitemap in
// the same loop - see agent-docs/repo-map.md).
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import App from '../src/App.jsx';

// Data-backed pages fetch on mount; return the API envelope with empty data so
// Blog/Careers fall back to their local content deterministically.
vi.mock('axios', () => ({
  default: {
    get: vi.fn(async () => ({ data: { success: true, data: [] } })),
    post: vi.fn(async () => ({ data: { success: true } })),
  },
}));

// Analytics injects scripts on mount; irrelevant for rendering tests.
vi.mock('@vercel/analytics/react', () => ({ Analytics: () => null }));

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <HelmetProvider>
        <App />
      </HelmetProvider>
    </MemoryRouter>
  );

const heading = (name) =>
  screen.findByRole('heading', { level: 1, name }, { timeout: 15000 });

const mainNav = () => within(screen.getByRole('navigation', { name: 'Main' }));

afterEach(cleanup);

const routes = [
  { path: '/', heading: /ai native/i },
  { path: '/commandcore', heading: /commandcore/i },
  { path: '/case-studies', heading: /deployed inside the perimeter/i },
  { path: '/case-studies/situational-awareness', heading: /situational awareness/i },
  { path: '/case-studies/does-not-exist', heading: /case study not found/i },
  { path: '/industries', heading: /one platform/i },
  { path: '/industries/marketing', heading: /marketing\s+os/i },
  { path: '/industries/fashion-lifestyle', heading: /fashion\s*&\s*lifestyle\s+os/i },
  { path: '/industries/industrial', heading: /manufacturing\s+os/i },
  { path: '/industries/construction', heading: /construction\s+os/i },
  { path: '/industries/secure', heading: /secure\s+os/i },
  { path: '/industries/digital-twin', heading: /digital\s+twin/i },
  { path: '/pricing', heading: /we don\u2019t sell seats/i },
  { path: '/partners', heading: /partners behind every deployment/i },
  { path: '/infrastructure', heading: /ai infrastructure, ready to run/i },
  { path: '/people', heading: /people behind arinox/i },
  { path: '/get-started', heading: /tell us about your business/i },
  { path: '/blog', heading: /from inside/i },
  { path: '/blog/aks-workshop-global-sovereign-ai', heading: /aks workshop global/i },
  { path: '/careers', heading: /build systems that/i },
  { path: '/contact', heading: /discovery session/i },
  { path: '/privacy', heading: /privacy policy/i },
  { path: '/terms', heading: /terms of service/i },
];

describe('every public route renders real content', () => {
  for (const route of routes) {
    it(`renders ${route.path}`, async () => {
      renderAt(route.path);
      expect(await heading(route.heading)).toBeTruthy();
    }, 20000);
  }
});

describe('footer', () => {
  it('shows the NVIDIA Inception member badge', async () => {
    const { container } = renderAt('/');
    await heading(/ai native/i);
    expect(container.querySelector('img[alt="NVIDIA Inception Program"]')).toBeTruthy();
  }, 20000);
});

describe('partners page', () => {
  it('hero shows the linked-rings light field, not a drawn illustration', async () => {
    const { container } = renderAt('/partners');
    await heading(/partners behind every deployment/i);
    expect(container.querySelector('.pf[data-shape="links"] canvas')).toBeTruthy();
    expect(container.querySelector('img[src$="partners-hero.svg"]')).toBeNull();
    expect(container.querySelector('img[src*="partners-stack"]')).toBeNull();
  }, 20000);
});

describe('header navigation', () => {
  it('top-level nav links route between pages', async () => {
    renderAt('/');
    fireEvent.click(mainNav().getByRole('link', { name: /^industries$/i }));
    expect(await heading(/deployed inside the perimeter/i)).toBeTruthy();

    fireEvent.click(mainNav().getByRole('link', { name: /^blog$/i }));
    expect(await heading(/from inside/i)).toBeTruthy();
  }, 30000);

  it('Industries panel links are in the page (crawlable) and route to an industry page', async () => {
    renderAt('/');
    for (const id of ['bfsi', 'healthcare', 'manufacturing', 'defence', 'government', 'fmcg', 'retail']) {
      expect(document.querySelector(`nav[aria-label="Main"] a[href="/industry/${id}"]`)).toBeTruthy();
    }
    fireEvent.click(document.querySelector('nav[aria-label="Main"] a[href="/industry/defence"]'));
    expect(await heading(/intelligence that never phones home/i)).toBeTruthy();
  }, 30000);

  it('Company dropdown opens and routes to Partners', async () => {
    renderAt('/');
    const company = mainNav().getByRole('link', { name: /^company$/i });
    fireEvent.mouseOver(company);
    fireEvent.focus(company);
    const partners = await mainNav().findByRole('link', { name: /^partners/i }, { timeout: 5000 });
    fireEvent.click(partners);
    expect(await heading(/partners behind every deployment/i)).toBeTruthy();
  }, 30000);

  it('mobile menu lists the six Products items flat, plus All products', async () => {
    renderAt('/');
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const mobile = within(screen.getByRole('navigation', { name: 'Mobile' }));
    expect(mobile.getByRole('link', { name: 'Products' })).toBeTruthy();
    for (const label of ['Hardware', 'By industry', 'By function']) {
      expect(mobile.queryByText(label)).toBeNull();
    }
    for (const name of ['CommandCore', 'Marketing OS', 'Fashion & Lifestyle OS', 'Manufacturing OS', 'Secure OS', 'Digital Twin++']) {
      expect(mobile.getByRole('link', { name: new RegExp(name.replace(/[+&]/g, '\\$&')) })).toBeTruthy();
    }
    expect(mobile.getByRole('link', { name: 'All products' }).getAttribute('href')).toBe('/industries');
  }, 30000);

  it('dropdown group opens on hover and its links route', async () => {
    renderAt('/');
    const products = mainNav().getByRole('link', { name: /^products$/i });
    fireEvent.mouseOver(products);
    fireEvent.focus(products);
    const manufacturing = await mainNav().findByRole(
      'link',
      { name: /manufacturing os/i },
      { timeout: 5000 }
    );
    fireEvent.click(manufacturing);
    expect(await heading(/manufacturing\s+os/i)).toBeTruthy();
  }, 30000);
});

describe('footer', () => {
  it('links to Pricing overview from the Company column, and to YouTube and LinkedIn', async () => {
    renderAt('/');
    await heading(/ai native/i);
    const footer = within(screen.getByRole('contentinfo'));

    const company = within(screen.getByRole('heading', { name: 'Company' }).parentElement);
    const pricing = company.getByRole('link', { name: 'Pricing overview' });
    expect(pricing.getAttribute('href')).toBe('/pricing');

    // Pricing belongs to Company, not to the Products column.
    const products = within(screen.getByRole('heading', { name: 'Products' }).parentElement);
    expect(products.queryByRole('link', { name: /pricing/i })).toBeNull();

    const social = within(screen.getByRole('heading', { name: 'Follow us' }).parentElement);
    expect(social.getByRole('link', { name: 'YouTube' }).getAttribute('href')).toBe('https://youtube.com/@arinoxai');
    expect(social.getByRole('link', { name: 'LinkedIn' })).toBeTruthy();
    expect(footer.getByRole('heading', { name: 'Industries' })).toBeTruthy();
  }, 30000);
});

describe('get-started page offices', () => {
  it('lists India and international offices, with no dropped cities', async () => {
    renderAt('/get-started');
    await heading(/tell us about your business/i);

    // One quiet "Offices" line under the flow (2026-11-26); every city still listed.
    expect(screen.getByText('Offices')).toBeTruthy();

    for (const city of ['Bengaluru', 'Hyderabad', 'New Delhi', 'New York', 'Bangkok', 'Dubai']) {
      expect(screen.getByText(city)).toBeTruthy();
    }
    expect(screen.queryByText('Sharjah')).toBeNull();
    expect(screen.queryByText('New Jersey')).toBeNull();
  }, 30000);
});

describe('legacy URL redirects', () => {
  it('/solutions redirects to CommandCore', async () => {
    renderAt('/solutions');
    expect(await heading(/commandcore/i)).toBeTruthy();
  }, 20000);

  it('/pricing/discovery redirects to the client intake page', async () => {
    renderAt('/pricing/discovery');
    expect(await heading(/tell us about your business/i)).toBeTruthy();
  }, 20000);

  it('/about redirects to the homepage', async () => {
    renderAt('/about');
    expect(await heading(/ai native/i)).toBeTruthy();
  }, 20000);

  it('/industries/apparel redirects to the Fashion & Lifestyle OS page', async () => {
    renderAt('/industries/apparel');
    expect(await heading(/fashion\s*&\s*lifestyle\s+os/i)).toBeTruthy();
  }, 20000);
});

describe('product tour (Fashion & Lifestyle OS)', () => {
  it('switches stage consoles on selection', async () => {
    renderAt('/industries/fashion-lifestyle');
    await heading(/fashion\s*&\s*lifestyle\s+os/i);
    fireEvent.click(screen.getByRole('button', { name: /sell/i }));
    expect(await screen.findByText(/allocation for order 2044/i)).toBeTruthy();
  }, 30000);
});

describe('sector line sheet (Fashion & Lifestyle OS)', () => {
  it('defaults to All sectors and swaps content on selection', async () => {
    renderAt('/industries/fashion-lifestyle');
    await heading(/fashion\s*&\s*lifestyle\s+os/i);
    expect(screen.getByText(/every order against its ship window/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /footwear/i }));
    expect(await screen.findByText(/outsole delivery slipping/i)).toBeTruthy();
  }, 30000);
});

describe('share affordances', () => {
  it('blog post + case study expose WhatsApp, Email and Copy link', async () => {
    renderAt('/blog/aks-workshop-global-sovereign-ai');
    await screen.findByRole('link', { name: /whatsapp: aks workshop/i });
    expect(screen.getByRole('link', { name: /share by email/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /copy the page link/i })).toBeTruthy();
    cleanup();

    renderAt('/case-studies/situational-awareness');
    expect(await screen.findByRole('link', { name: /whatsapp: situational awareness/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: /share by email/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /copy the page link/i })).toBeTruthy();
  }, 30000);
});

describe('404 page', () => {
  it('unknown URL renders the NotFound page', async () => {
    renderAt('/this-page-does-not-exist');
    expect(await heading(/left the perimeter/i)).toBeTruthy();
  }, 20000);

  it('"Back to home" button on the 404 returns to the homepage', async () => {
    renderAt('/nope');
    fireEvent.click(await screen.findByRole('link', { name: /back to home/i }, { timeout: 15000 }));
    expect(await heading(/ai native/i)).toBeTruthy();
  }, 30000);
});
