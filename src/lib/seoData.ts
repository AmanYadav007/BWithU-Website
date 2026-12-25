/**
 * Plain data shared by the React page and the build (vite.config.ts injects JSON-LD and crawlable text from it).
 * No import.meta.env here, so Node can load it.
 */
export const URL_SITE = 'https://bwithu.live'

/** Company socials (verified handles from company/BWITHU-BRIEF.md). */
export const companySocials = {
  x: 'https://x.com/BwithU0',
  instagram: 'https://www.instagram.com/bwith_u00/',
  linkedin: 'https://www.linkedin.com/company/bwithu-ai',
}

/**
 * Aman's own socials. TODO(Aman): paste the profile URLs. An empty string hides that icon and
 * leaves it out of the structured data.
 */
export const founderSocials = {
  linkedin: '', // TODO: e.g. https://www.linkedin.com/in/your-handle
  x: '', // TODO: e.g. https://x.com/your-handle
  instagram: '', // TODO: e.g. https://www.instagram.com/your-handle/
  github: '', // TODO: e.g. https://github.com/your-handle
}

export const founder = {
  name: 'Aman Yadav',
  role: 'Founder',
  motto: 'Boring discipline.',
  photo: '/founder/aman-yadav-stage.webp',
  alt: 'Aman Yadav, founder of BwithU',
}

export const aboutLines = {
  what: 'BwithU is an AI companion you video-call in your browser. Pick a companion, tap start, and talk. She talks back in a real voice, with a live face.',
  why: 'It exists so someone is always there to talk to. At 3 am or 3 pm.',
  different: [
    'Hindi, Hinglish, English and Spanish.',
    'Calls are not recorded or stored. What she remembers stays on your device.',
    'Works in your browser. Nothing to install.',
    '7 free minutes a day. No sign-up.',
  ],
}

/** Short honest lines next to the founder portrait on /about. */
export const founderLines = [
  'A solo founder, building BwithU from India.',
  'He builds it with a team of AI agents he manages.',
  'One question behind every choice: “How would Apple do it?”',
]

export const journey = [
  { when: 'About 5 years ago', title: 'It started in a diary.', text: 'Aman wrote down an idea: someone always there to talk to.' },
  { when: 'Before AI was everywhere', title: 'He built alone.', text: 'The first prototypes were a chat-based AI companion, with accounts and memory.' },
  { when: 'Many MVPs later', title: 'Lots of versions, lots of lessons.', text: 'Each one taught what a companion should and should not be.' },
  { when: 'Today', title: 'A live face and a real voice.', text: 'Video-call her in your browser, in Hindi, English and Spanish.' },
]

export const faqs = [
  { q: 'Is it free?', a: 'Yes. 7 free minutes a day, no sign-up.' },
  { q: 'Do I need to sign up or install an app?', a: 'No. Open BwithU in your browser, tap “Start free call” and talk. It works on your phone or computer.' },
  { q: 'Is the camera required?', a: 'No. She only sees you if you turn your camera on.' },
  { q: 'Is it private?', a: 'We don’t store your call audio or transcripts. What she remembers about you is saved on your device, not our servers, and you can delete it anytime.' },
  { q: 'Which languages?', a: 'English, Hindi, Hinglish and Spanish.' },
  { q: 'Is she a real person?', a: 'No. She’s an AI companion, with a lifelike face and voice.' },
  { q: 'Who makes BwithU?', a: 'BwithU is built in India by Aman Yadav, a solo founder, with a team of AI agents he manages.' },
]

const compact = <T extends Record<string, unknown>>(o: T) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v && (!Array.isArray(v) || v.length))) as T

export function buildJsonLd() {
  const logo = `${URL_SITE}/brand/icon-512.png`
  const founderSame = Object.values(founderSocials).filter(Boolean)
  const orgSame = Object.values(companySocials).filter(Boolean)
  const person = compact({
    '@type': 'Person',
    '@id': `${URL_SITE}/#aman-yadav`,
    name: founder.name,
    jobTitle: founder.role,
    image: `${URL_SITE}${founder.photo}`,
    url: `${URL_SITE}/about/`,
    worksFor: { '@id': `${URL_SITE}/#org` },
    sameAs: founderSame,
  })
  return [
    {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${URL_SITE}/#org`,
          name: 'BwithU',
          url: URL_SITE,
          logo,
          description: 'BwithU is an AI companion you video-call in your browser. Hindi, Hinglish, English and Spanish. Free, private, no sign-up.',
          founder: { '@id': `${URL_SITE}/#aman-yadav` },
          sameAs: orgSame,
        },
        person,
        {
          '@type': 'WebSite',
          '@id': `${URL_SITE}/#website`,
          name: 'BwithU',
          url: URL_SITE,
          publisher: { '@id': `${URL_SITE}/#org` },
          inLanguage: 'en',
        },
        {
          '@type': 'SoftwareApplication',
          name: 'BwithU',
          applicationCategory: 'LifestyleApplication',
          operatingSystem: 'Any (web browser)',
          url: 'https://app.bwithu.live/',
          image: `${URL_SITE}/og.png`,
          description: 'A warm AI companion you can video-call in your browser. Talk in English, Hindi, Hinglish or Spanish. 7 free minutes a day, no sign-up.',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', description: '7 free minutes a day, no sign-up' },
          author: { '@id': `${URL_SITE}/#org` },
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ]
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/** Plain HTML shown to crawlers that don't run JS. React replaces it when the page loads. */
export function buildStaticHtml() {
  return `<div id="static-content" style="padding:96px 24px;max-width:720px;margin:0 auto;color:#f5f6fa;font-family:Manrope,system-ui,sans-serif">
<h1>BwithU: an AI companion you can video-call</h1>
<p>${esc(aboutLines.what)}</p>
<p>${esc(aboutLines.why)}</p>
<ul>${aboutLines.different.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
<p>Companions: Aiko, Maya, Elena and Zara.</p>
<p><a href="/about/">About BwithU and ${esc(founder.name)}</a></p>
<h2>Questions</h2>
${faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('\n')}
<p><a href="https://app.bwithu.live/">Start a free call</a></p>
</div>`
}

/** Plain company facts for the About page (true as of 19 Dec 2026). */
export const companyFacts: { label: string; value: string }[] = [
  { label: 'Founded', value: '2025' },
  { label: 'Based in', value: 'Mumbai, India' },
  { label: 'Funding', value: 'Self-funded' },
  { label: 'Registered', value: 'MSME (Udyam), Government of India' },
  { label: 'Programs', value: 'NVIDIA Inception · AWS Activate · Cartesia Startups Grant · Sarvam Startup Program' },
  { label: 'Contact', value: 'hello@bwithu.live' },
]

/** "Thank you" credits on the About page: services and open-source work BwithU is built with. Names only: logos are only shown for the startup programs (About.tsx). */
export const thanks = {
  partners: ['Anthropic (Claude Code)', 'NVIDIA', 'Sarvam AI', 'Cartesia', 'Modal', 'Cloudflare', 'Contabo', 'PostHog', 'Microsoft'],
  openSource: ['OpenAvatarChat', 'LAM', 'Pocket TTS by Kyutai', 'Silero VAD', 'SenseVoice', 'faster-whisper'],
}
