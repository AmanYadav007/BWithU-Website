/**
 * Blog pipeline (Node only, used by the Vite plugin in vite.config.ts and by tests).
 * Posts are Markdown files in content/blog/ with frontmatter. Drafts are skipped everywhere.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { marked } from 'marked'
import { URL_SITE, founder } from '../src/lib/seoData.ts'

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
header.top{display:flex;align-items:center;justify-content:space-between;max-width:720px;margin:0 auto;padding:20px 20px}
header.top a{color:var(--ink);text-decoration:none;font-weight:700}header.top{gap:16px}header.top a.logo{display:flex;flex:none}header.top a.logo img{height:26px;width:auto}@media(max-width:440px){header.top a.logo img{height:20px}header.top nav{gap:12px}header.top nav a{font-size:14px}header.top nav a.go{padding:7px 12px}header.top{padding:16px}}
header.top nav{display:flex;align-items:center;gap:18px}
header.top nav a{font-weight:500;color:var(--ink-2);font-size:15px}
header.top nav a.go{background:var(--aurora);color:#fff;font-weight:700;padding:8px 16px;border-radius:999px;white-space:nowrap}
@media(max-width:520px){header.top nav a.hide{display:none}}
.tl{list-style:none;margin:1.5em 0 0;padding:0 0 0 0;border-left:1px solid var(--line-2)}.tl li{position:relative;padding:0 0 28px 24px;margin:0}
.tl li:before{content:"";position:absolute;left:-5px;top:10px;width:10px;height:10px;border-radius:50%;background:var(--aurora)}
.tl .w{font-size:14px;color:var(--ink-3);margin:0}.tl .tt{font-size:19px;font-weight:700;color:var(--ink);margin:2px 0 0}.tl .x{font-size:16px;margin:2px 0 0}
.diff{list-style:none;padding:0}.diff li{color:var(--ink);padding-left:28px;position:relative;font-size:17px}.diff li:before{content:"\\2713";position:absolute;left:0;color:var(--cyan,#4fd8ff)}
.eyebrow{font-size:13px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-3);margin:0 0 12px}
.founder{display:flex;align-items:center;gap:16px;margin-top:64px;padding-top:28px;border-top:1px solid var(--line)}
.founder .ph{width:56px;height:56px;border-radius:50%;overflow:hidden;flex:none}.founder img{width:100%;height:100%;object-fit:cover;object-position:50% 30%;transform:scale(1.25);border-radius:0}
.founder p{margin:0;font-size:15px;line-height:1.6}.founder .q{color:var(--ink-3)}
.founder ul{list-style:none;display:flex;gap:14px;padding:0;margin:6px 0 0}.founder ul li{margin:0;font-size:14px}.founder ul a{color:var(--ink-3)}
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
footer.f{max-width:720px;margin:0 auto;padding:24px 20px 48px;color:var(--ink-3);font-size:14px;border-top:1px solid var(--line)}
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
<header class="top"><a href="/" aria-label="BwithU home" class="logo"><img src="/brand/lockup-white.svg" alt="BwithU" width="112" height="27"></a><nav aria-label="Main"><a class="hide" href="/">Home</a><a href="/about/">About</a><a href="/blog/">Blog</a><a class="go" href="https://app.bwithu.live/">Start your free call</a></nav></header>
${o.body}
<footer class="f">&copy; ${new Date().getFullYear()} BwithU. <a href="/">Home</a> &middot; <a href="/blog/rss.xml">RSS</a></footer>
</body></html>`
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
