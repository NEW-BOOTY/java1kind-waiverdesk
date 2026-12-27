// Copyright © 2026 Devin B. Royal. All Rights Reserved.
// Sitemap endpoint. State pages are included ONLY from PUBLISHED_STATES,
// so the sitemap can never list an unverified state page.
import type { APIRoute } from 'astro';
import { PUBLISHED_STATES } from '../lib/state-pages';

const routes = ['/', '/states/', '/forms/', '/catalog/', '/pricing/', '/membership/', '/about/', '/contact/', '/faq/', '/privacy/', '/terms/', '/refunds/', '/legal-disclaimer/'];
const stateRoutes = PUBLISHED_STATES.map((s) => `/states/${s.slug}/`);
const all = [...routes, ...stateRoutes];

export const GET: APIRoute = ({ site }) => {
  const base = site ? site.toString().replace(/\/$/, '') : '';
  const urls = all.map((r) => `  <url><loc>${base}${r}</loc></url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
// Copyright © 2026 Devin B. Royal. All Rights Reserved.
