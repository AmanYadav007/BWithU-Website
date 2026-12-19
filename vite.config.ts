import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { buildJsonLd, buildStaticHtml } from './src/lib/seoData'
import { renderAbout } from './build/about'
import { loadPosts, renderList, renderPost, renderRss, sitemapEntries } from './build/blog'

// Puts JSON-LD and crawlable text into the built HTML, so crawlers that skip JS still read them.
const seoHtml = () => ({
  name: 'seo-html',
  transformIndexHtml: (html: string) =>
    html
      .replace('<!--JSONLD-->', `<!--JSONLD-START-->${buildJsonLd().map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n    ')}<!--JSONLD-END-->`)
      .replace('<!--STATIC-->', `<!--STATIC-START-->${buildStaticHtml()}<!--STATIC-END-->`),
})

// About: dist/about/index.html from the built homepage shell (build/about.ts).
// Blog: every content/blog/*.md (not draft) becomes static HTML at dist/blog/<slug>/index.html, plus list, RSS and sitemap entries.
const blogPages = () => ({
  name: 'blog-pages',
  apply: 'build' as const,
  closeBundle() {
    const posts = loadPosts('content/blog')
    const tokens = readFileSync('src/tokens.css', 'utf8')
    const out = (rel: string, data: string) => {
      const f = `dist/${rel}`
      mkdirSync(f.slice(0, f.lastIndexOf('/')), { recursive: true })
      writeFileSync(f, data)
    }
    out('blog/index.html', renderList(posts, tokens))
    for (const p of posts) out(`blog/${p.slug}/index.html`, renderPost(p, tokens))
    out('about/index.html', renderAbout(readFileSync('dist/index.html', 'utf8')))
    out('blog/rss.xml', renderRss(posts))
    const sm = readFileSync('dist/sitemap.xml', 'utf8')
    out('sitemap.xml', sm.replace('</urlset>', `${sitemapEntries(posts)}\n</urlset>`))
  },
})

export default defineConfig({
  plugins: [react(), tailwindcss(), seoHtml(), blogPages()],
  // Same isolation headers as production (public/_headers): the embedded call needs a cross-origin isolated page.
  server: { headers: { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' } },
  preview: { headers: { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' } },
})
