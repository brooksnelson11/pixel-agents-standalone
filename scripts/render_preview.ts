/**
 * Headless preview of ~/.pixel-agents/layout.json -> office_preview.png
 * so we can SEE the office without a browser. Uses the real colorizeSprite +
 * furniture sprites. Walls are drawn as a simple slate tile (approximate; the
 * live app auto-tiles walls.png, but this is faithful enough to judge layout,
 * carpet colors, and decor placement). Run: npx tsx scripts/render_preview.ts
 */
import { PNG } from 'pngjs'
import { writeFileSync, readFileSync } from 'fs'
import { homedir } from 'os'
import { join } from 'path'
import { colorizeSprite } from '../webview-ui/src/office/colorize.js'
import {
  DESK_SQUARE_SPRITE, PLANT_SPRITE, BOOKSHELF_SPRITE, COOLER_SPRITE,
  WHITEBOARD_SPRITE, CHAIR_SPRITE, PC_SPRITE, LAMP_SPRITE,
} from '../webview-ui/src/office/sprites/spriteData.js'
import { FONT, GLYPH_W, GLYPH_H } from '../webview-ui/src/office/pixelFont.js'
import { GUITAR_SPRITE, AMP_SPRITE, POSTER_UT_SPRITE, POSTER_MUSIC_SPRITE, POSTER_MARKETS_SPRITE, POSTER_TRACKERS_SPRITE } from '../webview-ui/src/office/sprites/musicSprites.js'
import { NAMEPLATE_SPRITE, TV_SPRITE, POSTER_MOUNTAINS_SPRITE, PHOTO_SPRITE, BEAKER_SPRITE, GEAR_SPRITE, POSTER_MOUNTJOY_SPRITE, POSTER_SRV_SPRITE, CACTUS_SPRITE, REDBUTTON_SPRITE, RECLINER_SPRITE, COUCH_SPRITE, POSTER_BEARS_SPRITE, BOARDROOM_TABLE_SPRITE, HEADCHAIR_SPRITE } from '../webview-ui/src/office/sprites/decorSprites.js'
import { NAMEPLATES } from '../webview-ui/src/office/sprites/nameplates.js'

const TILE = 16, SCALE = 2
const SPRITES: Record<string, string[][]> = {
  desk: DESK_SQUARE_SPRITE, plant: PLANT_SPRITE, bookshelf: BOOKSHELF_SPRITE,
  cooler: COOLER_SPRITE, whiteboard: WHITEBOARD_SPRITE, chair: CHAIR_SPRITE,
  pc: PC_SPRITE, lamp: LAMP_SPRITE,
  guitar: GUITAR_SPRITE, amp: AMP_SPRITE, poster_ut: POSTER_UT_SPRITE, poster_music: POSTER_MUSIC_SPRITE,
  poster_markets: POSTER_MARKETS_SPRITE, poster_trackers: POSTER_TRACKERS_SPRITE,
  nameplate: NAMEPLATE_SPRITE, tv: TV_SPRITE, poster_mountains: POSTER_MOUNTAINS_SPRITE, photo: PHOTO_SPRITE,
  beaker: BEAKER_SPRITE, gear: GEAR_SPRITE, poster_mountjoy: POSTER_MOUNTJOY_SPRITE, poster_srv: POSTER_SRV_SPRITE,
  cactus: CACTUS_SPRITE, redbutton: REDBUTTON_SPRITE, recliner: RECLINER_SPRITE, couch: COUCH_SPRITE, poster_bears: POSTER_BEARS_SPRITE, boardroom_table: BOARDROOM_TABLE_SPRITE, headchair: HEADCHAIR_SPRITE,
  ...Object.fromEntries(NAMEPLATES.map((n) => [n.key, n.sprite])),
}

const layout = JSON.parse(readFileSync(join(homedir(), '.pixel-agents', 'layout.json'), 'utf8'))
const { cols, rows, tiles, furniture, tileColors } = layout
const W = cols * TILE, H = rows * TILE
const png = new PNG({ width: W * SCALE, height: H * SCALE })

function put(x: number, y: number, r: number, g: number, b: number) {
  for (let sx = 0; sx < SCALE; sx++) for (let sy = 0; sy < SCALE; sy++) {
    const X = x * SCALE + sx, Y = y * SCALE + sy
    const i = (Y * W * SCALE + X) * 4
    png.data[i] = r; png.data[i + 1] = g; png.data[i + 2] = b; png.data[i + 3] = 255
  }
}
function hex(x: number, y: number, h: string) {
  if (!h || h.length < 7) return
  put(x, y, parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16))
}
function draw(sp: string[][], ox: number, oy: number) {
  for (let r = 0; r < sp.length; r++) for (let c = 0; c < sp[r].length; c++) hex(ox + c, oy + r, sp[r][c])
}

const SOLID: string[][] = Array.from({ length: TILE }, () => Array(TILE).fill('#808080'))

// Floors + walls
for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
  const i = r * cols + c
  if (tiles[i] === 0) {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const edge = x === 0 || y === 0 || x === TILE - 1 || y === TILE - 1
      put(c * TILE + x, r * TILE + y, ...(edge ? [27, 30, 43] : [43, 47, 68]) as [number, number, number])
    }
  } else {
    const col = tileColors?.[i]
    draw(col ? colorizeSprite(SOLID, col) : SOLID, c * TILE, r * TILE)
  }
}
// Furniture (sprites may be taller than 1 tile; bottom-align tall ones)
for (const f of furniture) {
  const sp = SPRITES[f.type]
  if (!sp) continue
  draw(sp, f.col * TILE, f.row * TILE)  // top-aligned (matches footprint-sized sprites)
}

// Pixel-text labels (signage), matching the app's drawText
function fillWorld(wx: number, wy: number, size: number, r: number, g: number, b: number) {
  for (let dx = 0; dx < size; dx++) for (let dy = 0; dy < size; dy++) put(Math.round(wx + dx), Math.round(wy + dy), r, g, b)
}
for (const lb of (layout.labels ?? []) as Array<{ text: string; col: number; row: number; px: number; color: string }>) {
  const x0 = lb.col * TILE, y0 = lb.row * TILE, px = lb.px
  const r = parseInt(lb.color.slice(1, 3), 16), g = parseInt(lb.color.slice(3, 5), 16), b = parseInt(lb.color.slice(5, 7), 16)
  const upper = lb.text.toUpperCase()
  for (let pass = 0; pass < 2; pass++) {
    const off = pass === 0 ? 1 : 0
    const [cr, cg, cb] = pass === 0 ? [0, 0, 0] : [r, g, b]
    for (let i = 0; i < upper.length; i++) {
      const glyph = FONT[upper[i]] || FONT[' ']
      for (let gr = 0; gr < GLYPH_H; gr++) for (let gc = 0; gc < GLYPH_W; gc++) {
        if (glyph[gr][gc] === '#') fillWorld(x0 + i * (GLYPH_W + 1) * px + gc * px + off, y0 + gr * px + off, px, cr, cg, cb)
      }
    }
  }
}

writeFileSync(join('/root/pixel-agents-standalone', 'office_preview.png'), PNG.sync.write(png))
console.log(`wrote office_preview.png ${W * SCALE}x${H * SCALE}`)
