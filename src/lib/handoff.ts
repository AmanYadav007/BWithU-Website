/**
 * The call button does not just jump to another website: it becomes "Calling Aiko…" and the app opens on the same
 * moment ("Aiko is here"). This decides which links get that hand-off: only the plain call links to the app
 * (app root with ?face=), never privacy, terms, feedback or anything else on the app's origin.
 */
const FACES = ['aiko', 'maya', 'elena', 'zara']

export function handoffFace(href: string, appBase: string): string | null {
  try {
    const url = new URL(href)
    const app = new URL(appBase)
    if (url.origin !== app.origin || url.pathname !== app.pathname || url.hash) return null
    const face = url.searchParams.get('face')
    return face && FACES.includes(face) ? face : null
  } catch {
    return null
  }
}

/** Plain left-click only: new tab, new window, download and middle-click keep their normal behaviour. */
export function isPlainClick(e: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean; defaultPrevented: boolean }): boolean {
  return !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey
}
