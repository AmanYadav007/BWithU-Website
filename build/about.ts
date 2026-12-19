/** About page: prerendered to dist/about/index.html (Node only, same look as the blog pages). */
import { URL_SITE, aboutLines, founder, founderSocials, journey } from '../src/lib/seoData.ts'
import { crumbs, esc, page } from './blog.ts'

const socialNames: Record<string, string> = { linkedin: 'LinkedIn', x: 'X', instagram: 'Instagram', github: 'GitHub' }

export function renderAbout(tokens: string) {
  const shown = Object.entries(founderSocials).filter(([, u]) => u)
  const title = 'About BwithU: someone always there to talk to'
  const description = 'BwithU is an AI companion you video-call in your browser, built in India by Aman Yadav. Hindi, Hinglish, English and Spanish. Free, private, no sign-up.'
  const body = `<main>
<p class="eyebrow">About</p>
<h1>Someone always there to talk to.</h1>
<p>${esc(aboutLines.what)}</p>
<p>${esc(aboutLines.why)}</p>
<ul class="diff">${aboutLines.different.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
<h2>Our journey</h2>
<ol class="tl">${journey.map((j) => `<li><p class="w">${esc(j.when)}</p><p class="tt">${esc(j.title)}</p><p class="x">${esc(j.text)}</p></li>`).join('')}</ol>
<div class="founder"><span class="ph"><img src="${esc(founder.photo)}" alt="${esc(founder.alt)}" width="56" height="56" loading="lazy"></span>
<div><p>Built by ${esc(founder.name)}, founder. <span class="q">&ldquo;${esc(founder.motto.replace(/\.$/, ''))}.&rdquo;</span></p>
${shown.length ? `<ul aria-label="${esc(founder.name)} on social media">${shown.map(([k, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener me">${socialNames[k] ?? k}</a></li>`).join('')}</ul>` : ''}</div></div>
</main>`
  const url = `${URL_SITE}/about/`
  return page({ title, description, path: '/about/', type: 'website', tokens, body,
    ld: [
      { '@context': 'https://schema.org', '@type': 'AboutPage', '@id': `${url}#page`, url, name: title, description, mainEntity: { '@id': `${URL_SITE}/#org` }, about: { '@id': `${URL_SITE}/#org` } },
      { '@context': 'https://schema.org', '@type': 'Organization', '@id': `${URL_SITE}/#org`, name: 'BwithU', url: URL_SITE, logo: `${URL_SITE}/brand/icon-512.png`, description, founder: { '@id': `${URL_SITE}/#aman-yadav` } },
      { '@context': 'https://schema.org', '@type': 'Person', '@id': `${URL_SITE}/#aman-yadav`, name: founder.name, jobTitle: founder.role, image: `${URL_SITE}${founder.photo}`, url, worksFor: { '@id': `${URL_SITE}/#org` }, ...(shown.length ? { sameAs: shown.map(([, u]) => u) } : {}) },
      crumbs([['Home', '/'], ['About', '/about/']]),
    ] })
}
