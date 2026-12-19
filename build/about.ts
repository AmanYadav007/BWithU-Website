/**
 * About page: dist/about/index.html is the built homepage shell (same JS/CSS bundle, so the same Nav, Footer and logo)
 * with About's own title, meta, canonical, JSON-LD and crawlable text. React (src/pages/About.tsx) replaces the text on load.
 */
import { URL_SITE, aboutLines, companyFacts, thanks, founder, founderLines, founderSocials, journey } from '../src/lib/seoData.ts'
import { crumbs, esc } from './blog.ts'

export const ABOUT_TITLE = 'About BwithU: someone always there to talk to'
export const ABOUT_DESCRIPTION = 'BwithU is an AI companion you video-call in your browser, built in India by Aman Yadav. Hindi, Hinglish, English and Spanish. Free, private, no sign-up.'

export function aboutJsonLd() {
  const url = `${URL_SITE}/about/`
  const shown = Object.values(founderSocials).filter(Boolean)
  return [
    { '@context': 'https://schema.org', '@type': 'AboutPage', '@id': `${url}#page`, url, name: ABOUT_TITLE, description: ABOUT_DESCRIPTION, mainEntity: { '@id': `${URL_SITE}/#org` }, about: { '@id': `${URL_SITE}/#org` } },
    { '@context': 'https://schema.org', '@type': 'Organization', '@id': `${URL_SITE}/#org`, name: 'BwithU', url: URL_SITE, logo: `${URL_SITE}/brand/icon-512.png`, description: ABOUT_DESCRIPTION, founder: { '@id': `${URL_SITE}/#aman-yadav` } },
    { '@context': 'https://schema.org', '@type': 'Person', '@id': `${URL_SITE}/#aman-yadav`, name: founder.name, jobTitle: founder.role, image: `${URL_SITE}${founder.photo}`, url, worksFor: { '@id': `${URL_SITE}/#org` }, ...(shown.length ? { sameAs: shown } : {}) },
    crumbs([['Home', '/'], ['About', '/about/']]),
  ]
}

/** Plain HTML for crawlers that skip JS. */
export function aboutStaticHtml() {
  return `<div id="static-content" style="padding:96px 24px;max-width:720px;margin:0 auto;color:#f5f6fa;font-family:Manrope,system-ui,sans-serif">
<h1>Someone always there to talk to.</h1>
<p>${esc(aboutLines.what)}</p>
<p>${esc(aboutLines.why)}</p>
<h2>The company</h2>
<dl>${companyFacts.map((f) => `<dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd>`).join('')}</dl>
<h2>Our journey</h2>
<ol>${journey.map((j) => `<li><p>${esc(j.when)}</p><h3>${esc(j.title)}</h3><p>${esc(j.text)}</p></li>`).join('')}</ol>
<h2>The founder</h2>
<figure><img src="${esc(founder.photo)}" alt="${esc(founder.alt)}" width="270" height="360"><figcaption>&ldquo;${esc(founder.motto)}&rdquo; ${esc(founder.name)}, ${esc(founder.role)}</figcaption></figure>
<ul>${founderLines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
<h2>Thank you</h2>
<p>Tools and services: ${thanks.partners.map(esc).join(', ')}.</p>
<p>Open source: ${thanks.openSource.map(esc).join(', ')}.</p>
</div>`
}

const between = (html: string, tag: string, inner: string) => {
  const re = new RegExp(`<!--${tag}-START-->[\\s\\S]*?<!--${tag}-END-->`)
  if (!re.test(html)) throw new Error(`about: marker ${tag} missing in dist/index.html`)
  return html.replace(re, () => `<!--${tag}-START-->${inner}<!--${tag}-END-->`)
}

const setAttr = (html: string, find: RegExp, value: string) => {
  if (!find.test(html)) throw new Error(`about: ${find} not found in dist/index.html`)
  return html.replace(find, (_m, a: string, b: string) => `${a}${esc(value)}${b}`)
}

/** Turns the built homepage HTML into the About page. */
export function renderAbout(shell: string) {
  const url = `${URL_SITE}/about/`
  let h = shell
  h = h.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(ABOUT_TITLE)}</title>`)
  h = setAttr(h, /(<meta name="description" content=")[^"]*(")/, ABOUT_DESCRIPTION)
  h = setAttr(h, /(<link rel="canonical" href=")[^"]*(")/, url)
  h = setAttr(h, /(<meta property="og:url" content=")[^"]*(")/, url)
  h = setAttr(h, /(<meta property="og:title" content=")[^"]*(")/, ABOUT_TITLE)
  h = setAttr(h, /(<meta property="og:description" content=")[^"]*(")/, ABOUT_DESCRIPTION)
  h = setAttr(h, /(<meta name="twitter:title" content=")[^"]*(")/, ABOUT_TITLE)
  h = setAttr(h, /(<meta name="twitter:description" content=")[^"]*(")/, ABOUT_DESCRIPTION)
  // The homepage hero images are not on this page.
  h = h.replace(/\s*<link rel="preload" as="image" href="\/faces\/[^"]*"[^>]*>/g, '')
  h = between(h, 'JSONLD', aboutJsonLd().map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n    '))
  h = between(h, 'STATIC', aboutStaticHtml())
  return h
}
