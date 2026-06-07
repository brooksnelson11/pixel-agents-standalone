/**
 * Tiny 5x7 pixel font for on-wall signage (KANBAN, WAR ROOM, room labels...).
 * drawText paints at device coords; callers pass px = worldPxPerFontPixel * zoom.
 */
export const GLYPH_W = 5
export const GLYPH_H = 7
const G = (...rows: string[]) => rows

export const FONT: Record<string, string[]> = {
  ' ': G('     ', '     ', '     ', '     ', '     ', '     ', '     '),
  A: G(' ### ', '#   #', '#   #', '#####', '#   #', '#   #', '#   #'),
  B: G('#### ', '#   #', '#   #', '#### ', '#   #', '#   #', '#### '),
  C: G(' ####', '#    ', '#    ', '#    ', '#    ', '#    ', ' ####'),
  D: G('#### ', '#   #', '#   #', '#   #', '#   #', '#   #', '#### '),
  E: G('#####', '#    ', '#    ', '#### ', '#    ', '#    ', '#####'),
  F: G('#####', '#    ', '#    ', '#### ', '#    ', '#    ', '#    '),
  G: G(' ####', '#    ', '#    ', '#  ##', '#   #', '#   #', ' ####'),
  H: G('#   #', '#   #', '#   #', '#####', '#   #', '#   #', '#   #'),
  I: G('#####', '  #  ', '  #  ', '  #  ', '  #  ', '  #  ', '#####'),
  J: G('#####', '   # ', '   # ', '   # ', '   # ', '#  # ', ' ##  '),
  K: G('#   #', '#  # ', '# #  ', '##   ', '# #  ', '#  # ', '#   #'),
  L: G('#    ', '#    ', '#    ', '#    ', '#    ', '#    ', '#####'),
  M: G('#   #', '## ##', '# # #', '#   #', '#   #', '#   #', '#   #'),
  N: G('#   #', '##  #', '# # #', '#  ##', '#   #', '#   #', '#   #'),
  O: G(' ### ', '#   #', '#   #', '#   #', '#   #', '#   #', ' ### '),
  P: G('#### ', '#   #', '#   #', '#### ', '#    ', '#    ', '#    '),
  Q: G(' ### ', '#   #', '#   #', '#   #', '# # #', '#  # ', ' ## #'),
  R: G('#### ', '#   #', '#   #', '#### ', '# #  ', '#  # ', '#   #'),
  S: G(' ####', '#    ', '#    ', ' ### ', '    #', '    #', '#### '),
  T: G('#####', '  #  ', '  #  ', '  #  ', '  #  ', '  #  ', '  #  '),
  U: G('#   #', '#   #', '#   #', '#   #', '#   #', '#   #', ' ### '),
  V: G('#   #', '#   #', '#   #', '#   #', '#   #', ' # # ', '  #  '),
  W: G('#   #', '#   #', '#   #', '# # #', '# # #', '## ##', '#   #'),
  X: G('#   #', '#   #', ' # # ', '  #  ', ' # # ', '#   #', '#   #'),
  Y: G('#   #', '#   #', ' # # ', '  #  ', '  #  ', '  #  ', '  #  '),
  Z: G('#####', '    #', '   # ', '  #  ', ' #   ', '#    ', '#####'),
  '0': G(' ### ', '#   #', '#  ##', '# # #', '##  #', '#   #', ' ### '),
  '1': G('  #  ', ' ##  ', '  #  ', '  #  ', '  #  ', '  #  ', '#####'),
  '2': G(' ### ', '#   #', '    #', '   # ', '  #  ', ' #   ', '#####'),
  '3': G('#####', '   # ', '  #  ', '   # ', '    #', '#   #', ' ### '),
  '4': G('   # ', '  ## ', ' # # ', '#  # ', '#####', '   # ', '   # '),
  '5': G('#####', '#    ', '#### ', '    #', '    #', '#   #', ' ### '),
  '6': G(' ### ', '#    ', '#    ', '#### ', '#   #', '#   #', ' ### '),
  '7': G('#####', '    #', '   # ', '  #  ', ' #   ', ' #   ', ' #   '),
  '8': G(' ### ', '#   #', '#   #', ' ### ', '#   #', '#   #', ' ### '),
  '9': G(' ### ', '#   #', '#   #', ' ####', '    #', '    #', ' ### '),
  '-': G('     ', '     ', '     ', '#####', '     ', '     ', '     '),
  '!': G('  #  ', '  #  ', '  #  ', '  #  ', '  #  ', '     ', '  #  '),
  '.': G('     ', '     ', '     ', '     ', '     ', '     ', '  #  '),
  '/': G('    #', '    #', '   # ', '  #  ', ' #   ', '#    ', '#    '),
}

export function textWidth(text: string, px: number): number {
  return text.length * (GLYPH_W + 1) * px
}

/** Draw uppercase text at device (x,y) top-left. px = device pixels per font pixel. */
export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  px: number,
  color: string,
  shadow = 'rgba(0,0,0,0.6)',
): void {
  const upper = text.toUpperCase()
  const cellW = (GLYPH_W + 1) * px
  for (let pass = shadow ? 0 : 1; pass < 2; pass++) {
    ctx.fillStyle = pass === 0 ? shadow : color
    const off = pass === 0 ? 1 : 0   // tight 1px shadow so wall text doesn't bleed onto the floor
    for (let i = 0; i < upper.length; i++) {
      const glyph = FONT[upper[i]] || FONT[' ']
      const gx = x + i * cellW
      for (let r = 0; r < GLYPH_H; r++) {
        const row = glyph[r]
        for (let c = 0; c < GLYPH_W; c++) {
          if (row[c] === '#') ctx.fillRect(Math.round(gx + c * px + off), Math.round(y + r * px + off), Math.ceil(px), Math.ceil(px))
        }
      }
    }
  }
}
