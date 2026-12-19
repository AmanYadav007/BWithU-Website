/** Every external link lives here. */
export const site = {
  name: 'BwithU',
  tagline: 'Your AI companion, always with you.',
  url: 'https://bwithu.live',
  /** The call app. Faces and voices can be preselected with ?face= and ?voice=. VITE_APP_URL points local preview at a local app. */
  app: ((import.meta.env.VITE_APP_URL as string | undefined)?.replace(/\/?$/, '/')) || 'https://app.bwithu.live/',
  /** Built on the app's dev branch (Nov 2026); live once the app is deployed. */
  feedback: 'https://app.bwithu.live/#/feedback',
  privacy: 'https://app.bwithu.live/ui/privacy.html',
  terms: 'https://app.bwithu.live/ui/terms.html',
  email: 'hello@bwithu.live',
  x: 'https://x.com/BwithU0',
  instagram: 'https://www.instagram.com/bwith_u00/',
  linkedin: 'https://www.linkedin.com/company/bwithu-ai',
  /** Free talk time per person per day and per call (matches the app's limits). */
  freeMinutes: 7,
  /**
   * Google Apps Script web-app URL that appends signups to the waitlist sheet (google-sheets/waitlist.gs).
   * Public by design (it ships in the page). VITE_SHEETS_URL overrides it, e.g. for a test sheet.
   */
  sheetsUrl:
    import.meta.env.VITE_SHEETS_URL ||
    'https://script.google.com/macros/s/AKfycbx6ft9FO45LQGp8IardW7zjmyBbViBwHDbMH3LTWn9WX9PDW-lTZMpbNIPlbExpxCQq/exec',
} as const

export function appLink(params: { face?: string; voice?: string } = {}) {
  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString()
  return query ? `${site.app}?${query}` : site.app
}

/** The app's own call links use ?face=<id> (store/companion.ts reads it). */
export const callLink = (faceId?: string) => appLink({ face: faceId })
