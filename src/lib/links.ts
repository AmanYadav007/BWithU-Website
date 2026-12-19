/**
 * Header and footer links, shared by the React pages (Nav, Footer) and the static blog pages (build/blog.ts).
 * Plain data, no import.meta.env, so Node can load it.
 */
export const APP_URL = 'https://app.bwithu.live/'
export const CONTACT_EMAIL = 'hello@bwithu.live'

export const navLinks = [
  { href: '/#companions', label: 'Companions' },
  { href: '/#how', label: 'How it works' },
  { href: '/about/', label: 'About' },
  { href: '/blog/', label: 'Blog' },
  { href: '/#faq', label: 'FAQ' },
]

export const footerLinks: { label: string; href: string; external?: boolean }[] = [
  { label: 'Companions', href: '/#companions' },
  { label: 'About', href: '/about/' },
  { label: 'Blog', href: '/blog/' },
  { label: 'Feedback', href: 'https://app.bwithu.live/#/feedback' },
  { label: 'Privacy', href: 'https://app.bwithu.live/ui/privacy.html' },
  { label: 'Terms', href: 'https://app.bwithu.live/ui/terms.html' },
  { label: 'Contact', href: `mailto:${CONTACT_EMAIL}` },
  { label: 'Instagram', href: 'https://www.instagram.com/bwith_u00/', external: true },
  { label: 'X', href: 'https://x.com/BwithU0', external: true },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/bwithu-ai', external: true },
]
