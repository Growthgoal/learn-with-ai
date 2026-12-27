import fs from 'node:fs'
import { GROUPS, LEVELS, Skill, SKILLS, skillById } from './catalog/skills.js'
import type { Age, Proof } from './catalog/skills.js'
import { GUIDES } from './catalog/guides.js'
import { priceOf } from './catalog/prices.js'
import { catalog } from './store.js'
import type { Workbook } from './workbook/schema.js'

/**
 * What a page of Learn with AI says before any JavaScript runs.
 *
 * The app draws itself in the browser, so search engines, AI assistants and
 * link previews used to get one empty page with one title for all 309 skills.
 * Everybody now gets the page's own title, description and preview picture.
 * Crawlers also get its words as plain HTML. Those words must stay the ones
 * people see on the page: showing crawlers more than visitors is against
 * Google's rules, so a new section here needs its twin in web/src.
 */
const ORIGIN = 'https://growthgoal.in'
const HOME = `${ORIGIN}/learn/`

/** The same list as $is_crawler in the shop's nginx.conf. */
const CRAWLER =
  /facebookexternalhit|Facebot|WhatsApp|Twitterbot|LinkedInBot|Slackbot|Discordbot|TelegramBot|Pinterest|Googlebot|AdsBot-Google|Google-InspectionTool|Storebot-Google|bingbot|GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-SearchBot|Claude-User|PerplexityBot|Perplexity-User|Applebot|DuckDuckBot|YandexBot|Amazonbot|meta-externalagent|meta-externalfetcher/i
export const isCrawler = (userAgent: string | undefined) => CRAWLER.test(userAgent ?? '')

const AGE: Record<Age, string> = { 'kids-3-7': 'kids 3–7', 'kids-8-12': 'kids 8–12', teens: 'teens', college: 'college', working: 'working', seniors: 'seniors' }
const PROOF: Record<Proof, string> = { pages: 'Photo of your pages', file: 'Upload a file', result: 'Photo of what you made', typed: 'Type your answers', voice: 'Record your voice' }

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const isHindi = (s: string) => /[\u0900-\u097f]/.test(s)
const li = (s: string) => `<li${isHindi(s) ? ' lang="hi"' : ''}>${s}</li>`
/** Whole words only, so a search result never ends mid-word. */
const clip = (s: string, max: number) => (s.length <= max ? s : s.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[\s,.:;]+$/, '') + '…')

/** What the sample Basic workbook teaches: shown on the skill's page and read by crawlers. */
export interface Inside {
  /** The made-up learner it was written for. */
  learner: string
  canDo: string[]
  chapters: { title: string; goal: string }[]
}
const read = new Map<string, Inside | null>()
export function insideSample(skillId: string): Inside | null {
  const kept = read.get(skillId)
  if (kept !== undefined) return kept
  let inside: Inside | null = null
  try {
    const { learner, workbook } = JSON.parse(fs.readFileSync(catalog.sampleJsonPath(skillId, 1), 'utf8')) as { learner: { name: string }; workbook: Workbook }
    inside = { learner: learner.name, canDo: workbook.badge.canDo, chapters: workbook.chapters.map((c) => ({ title: c.title, goal: c.goal })) }
  } catch {
    // No sample for this skill yet: the page simply goes without the section.
  }
  read.set(skillId, inside)
  return inside
}

interface Page {
  status: number
  title: string
  description: string
  /** Null on pages no search engine should list. */
  canonical: string | null
  image: string
  body: string
  schema: object[]
}

const DEFAULT_IMAGE = `${HOME}listing/how-it-works.png`
const crumbs = (...trail: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [['GrowthGoal', `${ORIGIN}/`] as [string, string], ['Learn with AI', HOME] as [string, string], ...trail].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
})
const skillUrl = (s: Skill) => `${HOME}skill/${s.id}`
const link = (s: Skill) => `<a href="${skillUrl(s)}">${esc(s.name)}</a>`

function home(): Page {
  const from = Math.min(...SKILLS.map((s) => priceOf(s, 1).price))
  const guides = GUIDES.flatMap((g) => {
    const pdf = (['en', 'hi'] as const).filter((lang) => fs.existsSync(catalog.guidePath(g.slug, lang)))
    if (!pdf.length) return []
    return [`<li>${esc(g.title)} (<span lang="hi">${esc(g.titleHi)}</span>): ${pdf.map((lang) => `<a href="${HOME}api/guides/${g.slug}/${lang}.pdf">${lang === 'en' ? 'English' : 'हिंदी'}</a>`).join(', ')}</li>`]
  })
  return {
    status: 200,
    title: 'Learn with AI: a workbook for any skill | GrowthGoal',
    description: `Pick from ${SKILLS.length} skills, or name your own. Get a workbook written for you in English, Hindi or Hinglish, help when you are stuck, and a skill badge.`,
    canonical: HOME,
    image: DEFAULT_IMAGE,
    schema: [crumbs()],
    body: `<h1>Grow a little every day, with a workbook written just for you.</h1>
<p>Tell it who you are. It writes a workbook just for you, helps whenever you are stuck, checks your finished work, and gives you a skill badge when you can really do it.</p>
<p>${SKILLS.length} skills, or any skill you name · for ages 3 to 80+ · from ₹${from} a level, paid once</p>
<ol>
<li><b>Fill a short form.</b> Questions made for your skill: your goal, your level, your language.</li>
<li><b>Get your workbook.</b> Written for you, as a PDF and online.</li>
<li><b>Stuck? Ask.</b> Our AI teacher, or the ready prompt in your own ChatGPT, Gemini or Claude.</li>
<li><b>Hand it in.</b> Scan the QR code, then a photo, a file or a recording.</li>
<li><b>Earn the badge.</b> And skill points for the leaderboard. Not there yet? A free fix-up workbook for the gaps.</li>
</ol>
${guides.length ? `<h2>Start free: the basics of learning</h2>\n<p>Short guides that make every other skill easier. Free to download and print, in English and हिंदी.</p>\n<ul>${guides.join('\n')}</ul>` : ''}
<h2>What do you want to learn?</h2>
${GROUPS.map((g) => `<h3>${esc(g)}</h3>\n<ul>${SKILLS.filter((s) => s.group === g).map((s) => `<li>${link(s)}, from ₹${priceOf(s, 1).price}</li>`).join('\n')}</ul>`).join('\n')}
<p><a href="${HOME}testimonials">What learners say</a></p>`,
  }
}

function skillPage(s: Skill): Page {
  const url = skillUrl(s)
  const prices = LEVELS.map((l) => priceOf(s, l.n).price)
  const inside = insideSample(s.id)
  const image = fs.existsSync(catalog.coverPath(s.id)) ? `${HOME}api/skills/${s.id}/cover` : DEFAULT_IMAGE
  const hasSample = fs.existsSync(catalog.samplePath(s.id, 1))
  const ages = s.ages.map((a) => AGE[a]).join(', ')
  const more = SKILLS.filter((x) => x.group === s.group && x.id !== s.id).slice(0, 8)
  const long = `${s.name}: a workbook written for you | GrowthGoal`
  const description = clip(
    `Learn ${s.name} with a workbook written for you, help when you are stuck and a skill badge. From ₹${prices[0]}${hasSample ? ', with a free sample to see first' : ''}. In English, Hindi or Hinglish.`,
    165,
  )
  return {
    status: 200,
    title: long.length <= 65 ? long : `${s.name} | GrowthGoal`,
    description,
    canonical: url,
    image,
    schema: [
      crumbs([s.name, url]),
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: `${s.name}: Learn with AI workbook`,
        description,
        image,
        category: s.group,
        brand: { '@type': 'Brand', name: 'GrowthGoal' },
        offers: { '@type': 'AggregateOffer', priceCurrency: 'INR', lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: prices.length, availability: 'https://schema.org/InStock', url },
      },
    ],
    body: `<p><a href="${HOME}">Learn with AI</a> › ${esc(s.group)}</p>
<h1>${esc(s.name)}</h1>
<p>For ${ages} · English, हिंदी or Hinglish · ${PROOF[s.proof].toLowerCase()} · skill badge</p>
<img src="${image}" alt="${esc(s.name)} with Learn with AI" width="800" height="800">
${hasSample ? `<p><a href="${HOME}api/samples/${s.id}/1.pdf">See a sample Basic workbook (PDF)</a></p>` : ''}
${
  inside
    ? `<h2>What the Basic level teaches</h2>
<p>From our sample workbook, written for a made-up learner, ${esc(inside.learner)}. Yours is written around you.</p>
<h3>By the end, you can</h3>
<ul>${inside.canDo.map((c) => li(esc(c))).join('\n')}</ul>
<h3>Chapter by chapter</h3>
<ol>${inside.chapters.map((c) => li(`<b>${esc(c.title)}.</b> ${esc(c.goal)}`)).join('\n')}</ol>`
    : ''
}
<h2>About this skill</h2>
<p>${esc(s.name)}, for ${ages}. Five levels, one after another, take you from your first real result to mastering it: Basic, then Advanced, Pro, Expert and Master, each opening once you have the badge of the level before.</p>
<ul>${LEVELS.map((l, i) => `<li><b>${l.name}:</b> ${esc(l.about)} ₹${prices[i]}.</li>`).join('\n')}</ul>
<h2>How you learn it</h2>
<ol>
<li><b>Fill a short form.</b> Questions made for this skill: your goal, your own situation, your language.</li>
<li><b>Get your workbook.</b> As a PDF to print and online, with a QR code on every page.</li>
<li><b>Stuck? Ask.</b> Our AI teacher explains as often as you need, or paste the ready prompt into your own AI.</li>
<li><b>Hand in.</b> ${PROOF[s.proof]}: scan the QR, then send it. Check one page any time.</li>
<li><b>Earn your badge.</b> Or get a free fix-up workbook for the parts that need more practice.</li>
</ol>
${more.length ? `<h2>More like this</h2>\n<ul>${more.map((x) => `<li>${link(x)}</li>`).join('\n')}</ul>` : ''}`,
  }
}

const testimonials = (): Page => ({
  status: 200,
  title: 'What learners say about Learn with AI | GrowthGoal',
  description: 'Reviews of Learn with AI workbooks, written by the learner, or the parent beside a young learner, from their own workbook page.',
  canonical: `${HOME}testimonials`,
  image: DEFAULT_IMAGE,
  schema: [crumbs(['What learners say', `${HOME}testimonials`])],
  body: `<h1>What learners say</h1>
<p>Only the learner, or the parent beside a young learner, can write a review, from their own workbook page. We show first names and age groups only.</p>
<p><a href="${HOME}">See all ${SKILLS.length} skills</a></p>`,
})

/** A learner's own pages, and addresses that lead nowhere: they work for people but are never listed. */
const unlisted = (status: number, title = 'Learn with AI | GrowthGoal'): Page => ({
  status,
  title,
  description: 'A patient AI teacher for any skill: a workbook written for you, help whenever you are stuck, a fair check and a skill badge.',
  canonical: null,
  image: DEFAULT_IMAGE,
  schema: [],
  body: `<h1>${status === 404 ? 'We do not teach that skill yet' : 'Learn with AI'}</h1>\n<p><a href="${HOME}">See all skills</a></p>`,
})

/** `path` is what follows /learn. */
export function pageFor(path: string): Page {
  const p = path.replace(/\/+$/, '') || '/'
  if (p === '/') return home()
  if (p === '/testimonials') return testimonials()
  if (/^\/(w|start|badge)\/[^/]+$/.test(p) || p === '/new' || p === '/leaderboard') return unlisted(200, p === '/leaderboard' ? 'Leaderboard | Learn with AI' : undefined)
  const skill = /^\/skill\/([^/]+)$/.exec(p)
  const known = skill && skillById(skill[1])
  return known ? skillPage(known) : unlisted(404)
}

/** The built index.html, with this page's head and, for a crawler, its words. */
export function render(template: string, page: Page, crawler: boolean) {
  const head = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    page.canonical ? `<link rel="canonical" href="${page.canonical}" />` : '<meta name="robots" content="noindex" />',
    '<meta property="og:site_name" content="GrowthGoal" />',
    '<meta property="og:type" content="website" />',
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:image" content="${page.image}" />`,
    page.canonical ? `<meta property="og:url" content="${page.canonical}" />` : '',
    '<meta name="twitter:card" content="summary_large_image" />',
    ...page.schema.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`),
  ]
  // Functions, not strings: a "$" in the text must not be read as a pattern.
  let html = template
    .replace(/\s*<meta name="description"[^>]*>/, '')
    .replace(/<title>[\s\S]*?<\/title>/, () => head.filter(Boolean).join('\n    '))
  if (crawler) {
    html = html
      .replace(/\s*<script type="module"[\s\S]*?<\/script>/, '')
      .replace('<div id="root"></div>', () => `<div id="root"><main>\n${page.body}\n</main></div>`)
  }
  return html
}

export function sitemap() {
  const urls = [HOME, `${HOME}testimonials`, ...SKILLS.map(skillUrl)]
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`
}
