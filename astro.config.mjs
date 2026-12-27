// Copyright © 2026 Devin B. Royal. All Rights Reserved.
import { defineConfig } from 'astro/config';

// Static-first: no adapter, no server output, no secrets at build time.
// SITE_URL is set by the owner at deploy time; the fallback is a placeholder.
export default defineConfig({
  site: process.env.SITE_URL || 'https://example.invalid',
  output: 'static',
  build: { format: 'directory' },
});
// Copyright © 2026 Devin B. Royal. All Rights Reserved.
