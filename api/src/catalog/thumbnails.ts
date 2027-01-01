import path from 'node:path'
import { ROOT } from '../env.js'

/**
 * Listing pictures made by hand, in place of the cover Muse Image drew. They
 * live in the repo (api/assets/thumbnails, as <skill id>-<width>.webp), not in
 * output/, so they ship with the code. To add one: save its 240, 480 and 800
 * sizes there and say here what the picture shows, starting with the words
 * printed on it.
 */
export const THUMBNAIL_ALT: Record<string, string> = {
  'ai-literacy-how-ai-works-and-how-to-use-it': 'Understand Smart Tech Clearly: a friendly robot with its head open, showing glowing lights joined by wires',
  'prompt-engineering-and-ai-tools': 'Get Better AI Answers: a glowing chat bubble and a magic wand above a laptop',
  'chatgpt-and-ai-at-work': 'Finish Office Tasks Faster: a man at his desk as a glowing orb sorts his papers',
  'ai-for-students': 'Study Smarter Every Day: a smiling student at a desk with note cards and a glowing cube',
  'ai-image-and-video-creation': 'Turn Ideas Into Visuals: a film clapperboard, a rainbow from a prism, a photo and a strip of film',
  'python-basics': 'Code With Simple Logic: a blue and a yellow snake on a wall of puzzle blocks',
  'javascript-basics': 'Bring Web Pages Alive: a yellow block sending sparks to the switches on a web page',
  'html-and-css': 'Design Clean Web Pages: three layers of a web page, from wireframe to colour to finished layout',
  'build-a-website-with-wordpress': 'Launch Your Own Site: a crane lowering the last block onto a website',
  sql: 'Query Data Like Magic: a stack of database discs pouring sorted beads into a tray',
}

export const THUMBNAIL_WIDTHS = [240, 480, 800]

export const thumbnailPath = (skillId: string, width: number) =>
  skillId in THUMBNAIL_ALT && THUMBNAIL_WIDTHS.includes(width) ? path.join(ROOT, 'api', 'assets', 'thumbnails', `${skillId}-${width}.webp`) : null
