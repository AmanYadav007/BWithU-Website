import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parsePost, renderPost, renderRss, sitemapEntries } from './blog.ts'
import { renderAbout } from './about.ts'

const raw = `---
title: "Hello & welcome"
description: A test post
date: 2026-12-19
slug: hello
tags: [a, b]
---
# Heading

Body text here.`

test('parses frontmatter and renders markdown', () => {
  const p = parsePost('hello.md', raw)
  assert.equal(p.slug, 'hello')
  assert.deepEqual(p.tags, ['a', 'b'])
  assert.equal(p.draft, false)
  assert.match(p.html, /<h1>Heading<\/h1>/)
})

test('post page has canonical, Article JSON-LD and full text', () => {
  const html = renderPost(parsePost('hello.md', raw), '')
  assert.match(html, /rel="canonical" href="https:\/\/bwithu\.live\/blog\/hello\/"/)
  assert.match(html, /"@type":"Article"/)
  assert.match(html, /Aman Yadav/)
  assert.match(html, /Body text here\./)
})

test('rss and sitemap list the post', () => {
  const p = parsePost('hello.md', raw)
  assert.match(renderRss([p]), /blog\/hello\//)
  assert.match(sitemapEntries([p]), /blog\/hello\//)
})

test('missing title is an error', () => {
  assert.throws(() => parsePost('x.md', '---\ndescription: x\ndate: 2026-01-01\n---\nhi'))
})

test('about page: homepage shell gets its own canonical, meta, JSON-LD and text', () => {
  const shell = `<head><title>Home</title><meta name="description" content="h"><link rel="canonical" href="https://bwithu.live/">
<meta property="og:url" content="u"><meta property="og:title" content="t"><meta property="og:description" content="d">
<meta name="twitter:title" content="t"><meta name="twitter:description" content="d">
<link rel="preload" as="image" href="/faces/aiko.jpg" /><!--JSONLD-START--><script type="application/ld+json">{"@type":"FAQPage"}</script><!--JSONLD-END--></head>
<body><div id="root"><!--STATIC-START-->home<!--STATIC-END--></div><script type="module" src="/assets/index-x.js"></script></body>`
  const h = renderAbout(shell)
  assert.match(h, /<link rel="canonical" href="https:\/\/bwithu.live\/about\/">/)
  assert.match(h, /"@type":"AboutPage"/)
  assert.doesNotMatch(h, /FAQPage|\/faces\/aiko/)
  assert.match(h, /It started in a diary/)
  assert.match(h, /\/assets\/index-x\.js/)
})

test('blog pages use the homepage header and footer', () => {
  const html = renderPost(parsePost('hello.md', raw), '')
  assert.match(html, /<img src="\/brand\/lockup-white.svg" alt="BwithU">/)
  assert.match(html, /For people 18 and over/)
  assert.doesNotMatch(html, /RSS<\/a>/)
})
