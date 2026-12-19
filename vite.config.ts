import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { buildJsonLd, buildStaticHtml } from './src/lib/seoData'

// Puts JSON-LD and crawlable text into the built HTML, so crawlers that skip JS still read them.
const seoHtml = () => ({
  name: 'seo-html',
  transformIndexHtml: (html: string) =>
    html
      .replace('<!--JSONLD-->', buildJsonLd().map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n    '))
      .replace('<!--STATIC-->', buildStaticHtml()),
})

export default defineConfig({
  plugins: [react(), tailwindcss(), seoHtml()],
  // Same isolation headers as production (public/_headers): the embedded call needs a cross-origin isolated page.
  server: { headers: { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' } },
  preview: { headers: { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' } },
})
