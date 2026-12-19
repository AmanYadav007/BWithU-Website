/**
 * Blog pipeline (Node only, used by the Vite plugin in vite.config.ts and by tests).
 * Posts are Markdown files in content/blog/ with frontmatter. Drafts are skipped everywhere.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { marked } from 'marked'
import { URL_SITE, founder } from '../src/lib/seoData.ts'
import { APP_URL, CONTACT_EMAIL, footerLinks, navLinks } from '../src/lib/links.ts'

export type Post = {
  title: string
  description: string
  date: string // YYYY-MM-DD
  slug: string
  tags: string[]
  cover?: string
  draft: boolean
  html: string
  text: string
}

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const abs = (u: string) => (u.startsWith('http') ? u : `${URL_SITE}${u.startsWith('/') ? '' : '/'}${u}`)

export function parsePost(file: string, raw: string): Post {
  const m = raw.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!m) throw new Error(`${file}: missing frontmatter`)
  const fm: Record<string, string> = {}
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':')
    if (i > 0) fm[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, '')
  }
  const slug = fm.slug || file.replace(/\.md$/, '')
  for (const k of ['title', 'description', 'date']) if (!fm[k]) throw new Error(`${file}: frontmatter "${k}" is required`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fm.date)) throw new Error(`${file}: date must be YYYY-MM-DD`)
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`${file}: slug must be lowercase letters, digits, dashes`)
  const tags = (fm.tags || '').replace(/^\[|\]$/g, '').split(',').map((t) => t.trim().replace(/^["']|["']$/g, '')).filter(Boolean)
  const html = marked.parse(m[2], { async: false }) as string
  return {
    title: fm.title, description: fm.description, date: fm.date, slug, tags,
    cover: fm.cover || undefined, draft: fm.draft === 'true', html,
    text: html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
  }
}

export function loadPosts(dir: string): Post[] {
  let files: string[] = []
  try { files = readdirSync(dir).filter((f: string) => f.endsWith('.md')) } catch { /* no folder yet */ }
  const posts = files.map((f) => parsePost(f, readFileSync(join(dir, f), 'utf8'))).filter((p) => !p.draft)
  const seen = new Set<string>()
  for (const p of posts) { if (seen.has(p.slug)) throw new Error(`duplicate blog slug: ${p.slug}`); seen.add(p.slug) }
  return posts.sort((a, b) => b.date.localeCompare(a.date))
}

const fmtDate = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export function articleJsonLd(p: Post) {
  const url = `${URL_SITE}/blog/${p.slug}/`
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: p.title,
    description: p.description,
    datePublished: p.date,
    dateModified: p.date,
    mainEntityOfPage: url,
    url,
    image: abs(p.cover || '/og.png'),
    keywords: p.tags.join(', ') || undefined,
    author: { '@type': 'Person', '@id': `${URL_SITE}/#aman-yadav`, name: founder.name },
    publisher: { '@type': 'Organization', '@id': `${URL_SITE}/#org`, name: 'BwithU', logo: { '@type': 'ImageObject', url: `${URL_SITE}/brand/icon-512.png` } },
  }
}

const css = (tokens: string) => `${tokens}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--color-background-body);color:var(--color-text-primary);font-family:Manrope,system-ui,sans-serif;line-height:1.7;-webkit-font-smoothing:antialiased}
a{color:var(--color-text-accent)}
.eyebrow{font-size:13px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-3);margin:0 0 12px}
main{max-width:720px;margin:0 auto;padding:32px 20px 80px}
h1{font-size:clamp(30px,6vw,44px);line-height:1.15;letter-spacing:-.02em;margin:0 0 12px}
h2{font-size:24px;margin:2.2em 0 .5em;letter-spacing:-.01em}h3{font-size:19px;margin:1.8em 0 .4em}
p,li{font-size:18px;color:var(--ink-2)}p{margin:1.1em 0}li{margin:.4em 0}
img{max-width:100%;height:auto;border-radius:16px}
blockquote{margin:1.5em 0;padding-left:18px;border-left:3px solid var(--aurora);color:var(--ink)}
code{background:var(--glass);padding:2px 6px;border-radius:6px;font-size:.92em}
pre{background:var(--space-2);padding:16px;border-radius:12px;overflow:auto}pre code{background:none;padding:0}
.meta{color:var(--ink-3);font-size:14px;margin:0 0 28px}
.post-list{list-style:none;padding:0}.post-list li{border-top:1px solid var(--line);padding:22px 0}
.post-list a.t{display:block;font-size:22px;font-weight:700;color:var(--ink);text-decoration:none;letter-spacing:-.01em}
.post-list p{margin:6px 0 0;font-size:16px}
.cta{margin-top:56px;padding:24px;border:1px solid var(--line-2);border-radius:20px;background:var(--glass)}
.cta a.b{display:inline-block;margin-top:8px;padding:12px 22px;border-radius:999px;background:var(--aurora);color:#fff;font-weight:700;text-decoration:none}
/* Header and footer: hand-matched to src/components/Nav.tsx and Footer.tsx (same logo file and sizes). */
.wrap{max-width:1200px;margin:0 auto;padding:0 16px}@media(min-width:640px){.wrap{padding:0 24px}}@media(min-width:1024px){.wrap{padding:0 32px}}
header.top{position:sticky;top:0;z-index:50;border-bottom:1px solid rgb(245 246 250/.08);background:rgb(23 27 43/.85);-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px)}
header.top nav{display:flex;align-items:center;justify-content:space-between;height:56px}
header.top .logo{display:block}header.top .logo img{display:block;height:26px;width:auto;border-radius:0}
header.top .links{display:none;gap:40px}header.top .links a{font-size:15px;font-weight:500;color:#c3c7d9;text-decoration:none;transition:color .2s}header.top .links a:hover{color:#f5f6fa}
a.go{display:inline-flex;align-items:center;justify-content:center;height:44px;padding:0 24px;border-radius:999px;color:#fff;font-size:15px;font-weight:500;text-decoration:none;white-space:nowrap;background:linear-gradient(100deg,#9b4dff 0%,#7c3aed 55%,#38bdf8 130%);box-shadow:inset 0 1px 0 rgb(255 255 255/.25),0 10px 30px -10px rgb(155 77 255/.7)}
header.top .go{display:none}
header.top details{position:static}header.top summary{list-style:none;cursor:pointer;display:grid;place-items:center;width:40px;height:40px;border-radius:999px;border:1px solid rgb(255 255 255/.12);background:rgb(255 255 255/.05);color:#f5f6fa}
header.top summary::-webkit-details-marker{display:none}header.top summary .x{display:none}header.top details[open] summary .x{display:block}header.top details[open] summary .m{display:none}
header.top .panel{position:absolute;left:0;right:0;top:56px;height:calc(100dvh - 56px);display:flex;flex-direction:column;background:#080a12;border-top:1px solid rgb(245 246 250/.08);padding:16px 20px 32px}
header.top .panel a{border-bottom:1px solid rgb(245 246 250/.08);padding:20px 0;font-size:24px;font-weight:600;letter-spacing:-.012em;color:#f5f6fa;text-decoration:none}
header.top .panel a.go{margin-top:auto;height:56px;border:0;padding:0;font-size:16px;font-weight:500;justify-content:center}
@media(min-width:1024px){header.top nav{height:84px}header.top .logo img{height:34px}header.top .links,header.top .go{display:flex}header.top details{display:none}}
footer.f{margin-top:40px}footer.f .top{display:flex;flex-direction:column;align-items:center;gap:32px;border-top:1px solid rgb(245 246 250/.08);padding:56px 0;text-align:center}
footer.f .top img{display:block;height:32px;width:auto;border-radius:0}
footer.f ul{list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:12px 32px;padding:0;margin:0}footer.f li{margin:0;font-size:15px}
footer.f a{color:#858ba3;text-decoration:none;transition:color .2s}footer.f a:hover{color:#f5f6fa}
footer.f .bottom{display:flex;flex-direction:column;justify-content:space-between;gap:8px;border-top:1px solid rgb(245 246 250/.08);padding:24px 0;font-size:13.5px;color:#858ba3}footer.f .bottom p{margin:0;font-size:13.5px;color:#858ba3}
@media(min-width:640px){footer.f .bottom{flex-direction:row}}
`

export function page(o: { title: string; description: string; path: string; type: 'website' | 'article'; ld: unknown[]; body: string; tokens: string; image?: string; extraHead?: string }) {
  const url = `${URL_SITE}${o.path}`
  const img = abs(o.image || '/og.png')
  return `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#080a12"><meta name="color-scheme" content="dark">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="any">
<link rel="alternate" type="application/rss+xml" title="BwithU blog" href="/blog/rss.xml">
<meta property="og:type" content="${o.type}"><meta property="og:site_name" content="BwithU"><meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.description)}"><meta property="og:image" content="${img}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@BwithU0">
<meta name="twitter:title" content="${esc(o.title)}"><meta name="twitter:description" content="${esc(o.description)}"><meta name="twitter:image" content="${img}">
${o.extraHead || ''}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
${o.ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('\n')}
<style>${css(o.tokens)}</style></head>
<body>
${header()}
${o.body}
${footer()}
</body></html>`
}

const menuIcon = '<svg class="m" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg><svg class="x" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>'

/** Same header as the homepage Nav: lockup logo (26px, 34px on desktop), links, call button; CSS-only menu on mobile. */
function header() {
  const links = navLinks.map((l) => `<a href="${l.href}">${esc(l.label)}</a>`).join('')
  return `<header class="top"><nav aria-label="Main" class="wrap"><a href="/" aria-label="BwithU home" class="logo"><img src="/brand/lockup-white.svg" alt="BwithU"></a>
<div class="links">${links}</div>
<a class="go" href="${APP_URL}">Start your free call</a>
<details><summary aria-label="Menu">${menuIcon}</summary><div class="panel">${links}<a class="go" href="${APP_URL}">Start free call</a></div></details></nav></header>`
}

/** Same footer as the homepage Footer. */
function footer() {
  return `<footer class="f"><div class="wrap"><div class="top"><img src="/brand/lockup-white.svg" alt="BwithU">
<ul>${footerLinks.map((l) => `<li><a href="${l.href}"${l.external ? ' target="_blank" rel="noopener"' : ''}>${esc(l.label)}</a></li>`).join('')}</ul></div>
<div class="bottom"><p>&copy; ${new Date().getFullYear()} BwithU. For people 18 and over.</p><a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></div></div></footer>`
}

export const crumbs = (items: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${URL_SITE}${path}` })),
})

export function renderPost(p: Post, tokens: string) {
  const body = `<main><article>
<h1>${esc(p.title)}</h1>
<p class="meta"><time datetime="${p.date}">${fmtDate(p.date)}</time> &middot; ${esc(founder.name)}${p.tags.length ? ' &middot; ' + p.tags.map(esc).join(', ') : ''}</p>
${p.cover ? `<img src="${esc(p.cover)}" alt="" width="720">` : ''}
${p.html}
</article>
<div class="cta"><strong style="color:var(--ink)">Someone to talk to, face to face.</strong><br>Video-call a warm AI companion in your browser. 7 free minutes a day, no sign-up.<br><a class="b" href="https://app.bwithu.live/">Start a free call</a></div>
<p><a href="/blog/">&larr; All posts</a></p></main>`
  return page({ title: `${p.title} | BwithU`, description: p.description, path: `/blog/${p.slug}/`, type: 'article', image: p.cover, tokens, body,
    extraHead: `<meta property="article:published_time" content="${p.date}"><meta property="article:author" content="${esc(founder.name)}">`,
    ld: [articleJsonLd(p), crumbs([['Home', '/'], ['Blog', '/blog/'], [p.title, `/blog/${p.slug}/`]])] })
}

export function renderList(posts: Post[], tokens: string) {
  const body = `<main><h1>Blog</h1><p class="meta">Notes from building BwithU.</p>
${posts.length ? `<ul class="post-list">${posts.map((p) => `<li><a class="t" href="/blog/${p.slug}/">${esc(p.title)}</a><p class="meta" style="margin:4px 0 0"><time datetime="${p.date}">${fmtDate(p.date)}</time></p><p>${esc(p.description)}</p></li>`).join('')}</ul>` : '<p>First posts are coming soon.</p>'}
</main>`
  return page({ title: 'Blog | BwithU', description: 'Notes from building BwithU, the AI companion you can video-call in your browser.', path: '/blog/', type: 'website', tokens, body,
    ld: [{ '@context': 'https://schema.org', '@type': 'Blog', name: 'BwithU Blog', url: `${URL_SITE}/blog/`, publisher: { '@id': `${URL_SITE}/#org` },
      blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${URL_SITE}/blog/${p.slug}/`, datePublished: p.date })) },
      crumbs([['Home', '/'], ['Blog', '/blog/']])] })
}

export function renderRss(posts: Post[]) {
  const items = posts.map((p) => `<item><title>${esc(p.title)}</title><link>${URL_SITE}/blog/${p.slug}/</link><guid isPermaLink="true">${URL_SITE}/blog/${p.slug}/</guid><pubDate>${new Date(p.date + 'T00:00:00Z').toUTCString()}</pubDate><description>${esc(p.description)}</description>${p.tags.map((t) => `<category>${esc(t)}</category>`).join('')}</item>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>BwithU Blog</title><link>${URL_SITE}/blog/</link><description>Notes from building BwithU.</description><language>en</language><atom:link href="${URL_SITE}/blog/rss.xml" rel="self" type="application/rss+xml"/>
${items}
</channel></rss>`
}

export function sitemapEntries(posts: Post[]) {
  const e = [`  <url><loc>${URL_SITE}/blog/</loc><lastmod>${posts[0]?.date ?? new Date().toISOString().slice(0, 10)}</lastmod><changefreq>daily</changefreq><priority>0.7</priority></url>`]
  for (const p of posts) e.push(`  <url><loc>${URL_SITE}/blog/${p.slug}/</loc><lastmod>${p.date}</lastmod><priority>0.6</priority></url>`)
  return e.join('\n')
}
