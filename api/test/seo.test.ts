import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SKILLS } from '../src/catalog/skills.js'
import { isCrawler, pageFor, render, sitemap } from '../src/seo.js'

const TEMPLATE = `<head>
    <title>old</title>
    <meta name="description" content="old" />
    <script type="module" crossorigin src="/learn/assets/x.js"></script>
  </head><body><div id="root"></div></body>`

test('every skill has its own title, description and address, short enough for a search result', () => {
  const pages = SKILLS.map((s) => pageFor(`/skill/${s.id}`))
  assert.ok(pages.every((p) => p.status === 200))
  for (const k of ['title', 'description', 'canonical'] as const) assert.equal(new Set(pages.map((p) => p[k])).size, SKILLS.length, k)
  for (const p of pages) assert.ok(p.title.length <= 65 && p.description.length <= 165, p.title)
})

test('a crawler gets the words and no app; a person gets the app and no extra words', () => {
  const page = pageFor('/skill/excel')
  const bot = render(TEMPLATE, page, true)
  const person = render(TEMPLATE, page, false)
  assert.match(bot, /<h1>Excel<\/h1>/)
  assert.doesNotMatch(bot, /type="module"/)
  assert.match(person, /<div id="root"><\/div>/)
  assert.match(person, /type="module"/)
  for (const html of [bot, person]) assert.equal(html.match(/<title>/g)?.length, 1)
  for (const m of bot.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1])
})

test("a learner's own pages and unknown skills are never listed", () => {
  for (const p of ['/w/abcd1234', '/badge/abc123', '/start/excel', '/new', '/leaderboard']) {
    assert.equal(pageFor(p).canonical, null, p)
    assert.equal(pageFor(p).status, 200, p)
  }
  assert.equal(pageFor('/skill/no-such-skill').status, 404)
  assert.equal(pageFor('/anything/else').status, 404)
})

test('the home page links to every skill, and so does the sitemap', () => {
  const { body } = pageFor('/')
  for (const s of SKILLS) {
    assert.ok(body.includes(`/learn/skill/${s.id}"`), s.id)
    assert.ok(sitemap().includes(`/learn/skill/${s.id}<`), s.id)
  }
})

test('knows a crawler from a phone', () => {
  assert.ok(isCrawler('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'))
  assert.ok(isCrawler('Mozilla/5.0 (compatible; OAI-SearchBot/1.0)'))
  assert.ok(!isCrawler('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1'))
  assert.ok(!isCrawler(undefined))
})
