# BwithU Website

Marketing site for BwithU, the AI companion you can video-call at https://app.bwithu.live.
React 19 + Vite + Tailwind 4 + Framer Motion.

## Run

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-checks, then outputs dist/
npm run preview
```

## Deploy

Hosted on Cloudflare Pages (project `bwithu-website`, domain bwithu.live):

```bash
npm run build && npx wrangler pages deploy dist --project-name bwithu-website
```

`public/_redirects` sends `/privacy` and `/terms` to the app's pages, which are the single source of truth.

## Blog

1. Add one file `content/blog/<slug>.md` with frontmatter: `title`, `description`, `date` (YYYY-MM-DD), `slug`, `tags: [a, b]`, optional `cover`. Add `draft: true` to hide it.
2. `npm run build` prerenders `/blog/<slug>/` as static HTML (Article JSON-LD, canonical, OG), the `/blog/` list, `/blog/rss.xml` and the sitemap entries. No JS needed for crawlers.
3. Push and deploy as usual. Code lives in `build/blog.ts`; tests: `npm test`.

## Content

- `src/lib/site.ts`: every link (app, privacy, terms, email, X) and the free-minutes figure.
- `src/lib/companions.ts`: faces and voices. Ids must match the app's `web/src/config/companion.ts`;
  face cards link to `app.bwithu.live/?face=<id>`, which preselects that face.
- `public/faces/*.jpg`: renders of the 3D faces captured from the app. `public/voices/*.mp3`: the app's voice samples.
- Waitlist (the "your own companion" section) posts to the Google Sheet via `google-sheets/waitlist.gs`
  with source `custom-companion`.
- Keep the FAQ JSON-LD in `index.html` in sync with `src/sections/FAQ.tsx`.

## Brand

- Colors: Midnight `#080A12`, Slate `#171B2B`, Aurora `#9B4DFF`, Cyan `#38BDF8`, Porcelain `#F5F6FA` (tokens in `src/index.css`).
- Type: Manrope (display and body), loaded from Google Fonts.
- Logo: Brand 2.0 "The B" and lockups in `public/brand/` (masters: `design-system/logo/`), favicon set in `public/`.
