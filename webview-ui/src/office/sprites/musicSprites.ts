/**
 * Custom pixel-art sprites for theming (Studio music gear + wall posters).
 * Authored as legend-mapped char grids; '.' = transparent. 16px per tile.
 */
import type { SpriteData } from '../types.js'

function P(legend: Record<string, string>, rows: string[]): SpriteData {
  return rows.map((r) => Array.from(r, (ch) => (ch === '.' ? '' : legend[ch] ?? '')))
}

// ── Electric guitar (1x2 = 16x32), stands vertically ──
const GTR = {
  H: '#241a10', T: '#cdd1d6', N: '#9c7b50', F: '#41301d', f: '#d9dde2',
  R: '#c43b2e', D: '#7e2018', K: '#16110d', B: '#cdd1d6',
}
export const GUITAR_SPRITE: SpriteData = P(GTR, [
  '................', '................', '......HHHH......', '.....HTHHTH.....',
  '.....HTHHTH.....', '......HHHH......', '.......NN.......', '......NFFN......',
  '......NffN......', '......NFFN......', '......NFFN......', '......NffN......',
  '......NFFN......', '......NFFN......', '......NffN......', '......NFFN......',
  '......NFFN......', '......NffN......', '.....NNFFNN.....', '....RRRRRRRR....',
  '...RRRRRRRRRR...', '..RRRRRKKRRRRR..', '..RRRRRKKRRRRR..', '.RRRRRRBBRRRRRR.',
  '.RRRRDDDDDDRRRR.', '.RRRDDDDDDDDRRR.', '.RRRDDDDDDDDRRR.', '.RRRRDDDDDDRRRR.',
  '..RRRRRRRRRRRR..', '..RRRRRRRRRRRR..', '...RRRRRRRRRR...', '....RRRRRRRR....',
])

// ── Amp / speaker (1x1 = 16x16) ──
const AMP = { C: '#2a241e', X: '#3e362d', W: '#d8cba8', G: '#574b3d', O: '#14100b', w: '#8a7e68' }
export const AMP_SPRITE: SpriteData = P(AMP, [
  'CCCCCCCCCCCCCCCC', 'CXWXWXWXWXWXWXXC', 'CCCCCCCCCCCCCCCC', 'CGGGGGGGGGGGGGGC',
  'CGOOOOOOOOOOOOGC', 'CGOOOOwwwwOOOOGC', 'CGOOOwwwwwwOOOGC', 'CGOOOwwwwwwOOOGC',
  'CGOOOwwwwwwOOOGC', 'CGOOOOwwwwOOOOGC', 'CGOOOOOOOOOOOOGC', 'CGGGGGGGGGGGGGGC',
  'CCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCC', '.CC........CC...',
])

// ── UT orange/white checkerboard poster (1x2 = 16x32), generated ──
function checkerPoster(w: number, h: number, a: string, b: string, frame: string): SpriteData {
  const g: SpriteData = []
  for (let r = 0; r < h; r++) {
    const row: string[] = []
    for (let c = 0; c < w; c++) {
      if (r === 0 || r === h - 1 || c === 0 || c === w - 1) row.push(frame)
      else row.push((Math.floor((c - 1) / 2) + Math.floor((r - 1) / 2)) % 2 ? a : b)
    }
    g.push(row)
  }
  return g
}
void checkerPoster
// UT "Power T" poster (1x1): orange block-T on white, framed.
const PT = { f: '#b9892f', W: '#f7f7f7', o: '#ff8200' }
export const POSTER_UT_SPRITE: SpriteData = P(PT, [
  'ffffffffffffffff', 'fWWWWWWWWWWWWWWf', 'fWoooooooooooWWf', 'fWoooooooooooWWf',
  'fWWWWWoooWWWWWWf', 'fWWWWWoooWWWWWWf', 'fWWWWWoooWWWWWWf', 'fWWWWWoooWWWWWWf',
  'fWWWWWoooWWWWWWf', 'fWWWWWoooWWWWWWf', 'fWWWWWoooWWWWWWf', 'fWWWWWoooWWWWWWf',
  'fWWWWWoooWWWWWWf', 'fWWWWWoooWWWWWWf', 'fWWWWWWWWWWWWWWf', 'ffffffffffffffff',
])

// ── Markets poster (1x1): green up-trend chart → DCF/valuation tool ──
const MKT = { f: '#2f6f4f', k: '#0f1a14', g: '#34d399' }
export const POSTER_MARKETS_SPRITE: SpriteData = P(MKT, [
  'ffffffffffffffff', 'fkkkkkkkkkkkkkkf', 'fkkkkkkkkkkkkggf', 'fkkkkkkkkkkkgggf',
  'fkkkkkkkkkkggkgf', 'fkkkkkkkkkggkkkf', 'fkkkkkkkkggkkkkf', 'fkkkkkkkggkkkkkf',
  'fkkkkkkggkkkkkkf', 'fkkkkkggkkkkkkkf', 'fkkkkggkkkkkkkkf', 'fkkkggkkkkkkkkkf',
  'fkkggkkkkkkkkkkf', 'fkggkkkkkkkkkkkf', 'fkkkkkkkkkkkkkkf', 'ffffffffffffffff',
])

// ── Trackers poster (1x1): a little table/board → trackers tab ──
const TRK = { f: '#3a4a6a', k: '#10141f', b: '#60a5fa', w: '#cbd5e1' }
export const POSTER_TRACKERS_SPRITE: SpriteData = P(TRK, [
  'ffffffffffffffff', 'fkkkkkkkkkkkkkkf', 'fkbbbbbbbbbbbbkf', 'fkkkkkkkkkkkkkkf',
  'fkwwwwwwwwwwwwkf', 'fkkkkkkkkkkkkkkf', 'fkwwwwwwwwwwwwkf', 'fkkkkkkkkkkkkkkf',
  'fkwwwwwwwwwwwwkf', 'fkkkkkkkkkkkkkkf', 'fkwwwwwwwwwwwwkf', 'fkkkkkkkkkkkkkkf',
  'fkwwwwwwwwwwwwkf', 'fkkkkkkkkkkkkkkf', 'fkkkkkkkkkkkkkkf', 'ffffffffffffffff',
])

// ── Music poster (1x1 = 16x16): dark with a gold eighth-note ──
const MUS = { f: '#5a4a6a', k: '#1c1726', n: '#f5d142' }
export const POSTER_MUSIC_SPRITE: SpriteData = P(MUS, [
  'ffffffffffffffff', 'fkkkkknnnnkkkkkf', 'fkkkkknnnnkkkkkf', 'fkkkkknnnkkkkkkf',
  'fkkkkknnkkkkkkkf', 'fkkkkknkkkkkkkkf', 'fkkkkknkkkkkkkkf', 'fkkkkknkkkkkkkkf',
  'fkkkkknkkkkkkkkf', 'fkkkkknkkkkkkkkf', 'fkkknnnnkkkkkkkf', 'fkknnnnnnkkkkkkf',
  'fkknnnnnnkkkkkkf', 'fkkknnnnkkkkkkkf', 'fkkkkkkkkkkkkkkf', 'ffffffffffffffff',
])
