import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parsePost, renderPost, renderRss, sitemapEntries } from './blog.ts'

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
