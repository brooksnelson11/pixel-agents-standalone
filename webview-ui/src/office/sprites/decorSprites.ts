/**
 * Decor sprites: desk nameplate, wall TV, mountains poster, framed photo.
 * Legend-mapped char grids; '.' = transparent. 16px per tile. Generated.
 */
import type { SpriteData } from '../types.js'

function P(legend: Record<string, string>, rows: string[]): SpriteData {
  return rows.map((r) => Array.from(r, (ch) => (ch === '.' ? '' : legend[ch] ?? '')))
}

const NAMEPLATE_L = { D: '#3a2c18', B: '#e9cf86', b: '#c9a24b', s: '#9c7a2f' }
export const NAMEPLATE_SPRITE: SpriteData = P(NAMEPLATE_L, [
  '................................',
  '................................',
  '................................',
  '..DDDDDDDDDDDDDDDDDDDDDDDDDDDD..',
  '..DBBBBBBBBBBBBBBBBBBBBBBBBBBD..',
  '..DbbbbbbbbbbbbbbbbbbbbbbbbbbD..',
  '..DbbbbbbbbbbbbbbbbbbbbbbbbbbD..',
  '..DbbbbbbbbbbbbbbbbbbbbbbbbbbD..',
  '..DbbbbbbbbbbbbbbbbbbbbbbbbbbD..',
  '..DssssssssssssssssssssssssssD..',
  '..DDDDDDDDDDDDDDDDDDDDDDDDDDDD..',
  '.....DD..................DD.....',
  '................................',
  '................................',
  '................................',
  '................................',
])

const TV_L = { F: '#15171c', s: '#2f5b85', y: '#f5d76e', m: '#3c6b86', M: '#22323f', k: '#2a2e38' }
export const TV_SPRITE: SpriteData = P(TV_L, [
  '.FFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.',
  '.FssssssssssssssssssssssssssssF.',
  '.FssssssssssssssssssssssyyssssF.',
  '.FssssssssssssssssssssssyyssssF.',
  '.FssssssssssssssssssssssssssssF.',
  '.FssssssssssssssssmsssssssssssF.',
  '.FssssssmssssssssmsmssssssssssF.',
  '.FsssssmsmssssssmsssmsssssssssF.',
  '.FmmmmmmmmmmmmmmmmmmmmmmmmmmmmF.',
  '.FMMMMMMMMMMMMMMMMMMMMMMMMMMMMF.',
  '.FFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.',
  '.............kkkkkk.............',
  '.........kkkkkkkkkkkkkk.........',
  '................................',
  '................................',
  '................................',
])

const POSTER_MOUNTAINS_L = { f: '#6b5836', s: '#bfe3f2', w: '#ffffff', m: '#4f6b7a', M: '#34505e', G: '#2f6f4f' }
export const POSTER_MOUNTAINS_SPRITE: SpriteData = P(POSTER_MOUNTAINS_L, [
  'ffffffffffffffff',
  'fssssssssssssssf',
  'fssssssssssssssf',
  'fssssssssssssssf',
  'fsssswsssssssssf',
  'fssswMwssssssssf',
  'fssMMMMMsswssssf',
  'fsMMMMMMMwmwsssf',
  'fMMMMMMMmmmmmssf',
  'fMMMMMMmmmmmmmsf',
  'fsssssmmmmmmmmmf',
  'fssssmmmmmmmmmmf',
  'fmGmGmGmGmGmGmGf',
  'fGGGGGGGGGGGGGGf',
  'fGGGGGGGGGGGGGGf',
  'ffffffffffffffff',
])

const PHOTO_L = { f: '#c9a24b', b: '#1c2230', k: '#ffcc99', h: '#f1c061', s: '#2f5fa0', e: '#15171c' }
export const PHOTO_SPRITE: SpriteData = P(PHOTO_L, [
  'ffffffffffffffff',
  'fbbbbbbbbbbbbbbf',
  'fbbbbbbbbbbbbbbf',
  'fbbbbhhhhhhbbbbf',
  'fbbbhhhhhhhhbbbf',
  'fbbbhkkkkkkhbbbf',
  'fbbbheeeeeehbbbf',
  'fbbbhkkkkkkhbbbf',
  'fbbbbkkkkkkbbbbf',
  'fbbbbkkkkkkbbbbf',
  'fbbsssskkssssbbf',
  'fbbssssksssssbbf',
  'fbbssssssssssbbf',
  'fbbssssssssssbbf',
  'fbbssssssssssbbf',
  'ffffffffffffffff',
])

const BEAKER_L = { G: '#cfe8ee', L: '#3fd9a6', l: '#7df0c8', b: '#eafff7' }
export const BEAKER_SPRITE = P(BEAKER_L, [
  '................',
  '.....GGGGGG.....',
  '.....G....G.....',
  '.....G....G.....',
  '.....G....G.....',
  '....G......G....',
  '....G......G....',
  '...G..b.....G...',
  '...G.LLLLLL.G...',
  '..G.LLLlLLLL.G..',
  '..G.LLLLLLLL.G..',
  '..G.LLbLLLLL.G..',
  '..G.LLLLLLlL.G..',
  '..G.LLLLLLLL.G..',
  '...GGGGGGGGGG...',
  '................',
])

const GEAR_L = { X: '#9aa3ad', m: '#3a4048' }
export const GEAR_SPRITE = P(GEAR_L, [
  '................',
  '.....X..X.......',
  '....XXXXXX.X....',
  '..X.XXXXXXXX....',
  '..XXXXXXXXXX.X..',
  '..XXXXmmXXXXX...',
  '..XXXmmmmXXXX...',
  '...XXmm..mmXX...',
  '...XXmm..mmXX...',
  '..XXXmmmmXXXX...',
  '..XXXXmmXXXXX...',
  '..XXXXXXXXXX.X..',
  '..X.XXXXXXXX....',
  '....XXXXXX.X....',
  '.....X..X.......',
  '................',
])

const POSTER_MOUNTJOY_L = { f: '#3a2c18', b: '#efe7d5', t: '#3a2c18', m: '#5f7d6a', M: '#3c5346', w: '#ffffff' }
export const POSTER_MOUNTJOY_SPRITE = P(POSTER_MOUNTJOY_L, [
  'ffffffffffffffffffffffffffffffffffffffffffffffff',
  'fbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbf',
  'fbbttbbttbttttttbbbbbbbbbbbbttbbbttbbbttbbttbbbf',
  'fbbttbbttbttttttbbbbbbbbbbbbttbbbttbbbttbbttbbbf',
  'fbbttttttbbbttbbbbbbbbbbbbbbttbttbbttbttbbttbbbf',
  'fbbttttttbbbttbbbbbbbbbbbbbbttbttbbttbttbbttbbbf',
  'fbbttttttbbbttbbbbbbbbbbbbbbttbttbbttbbbttbbbbbf',
  'fbbttttttbbbttbbbbbbbbbbbbbbttbttbbttbbbttbbbbbf',
  'fbbttbbttbbbttbbbbbbbbbbttbbttbttbbttbbbttbbbbbf',
  'fbbttbbttbbbttbbbbbbbbbbttbbttbttbbttbbbttbbbbbf',
  'fbbttbbttbbbttbbbbbbbbbbbbttbbbbbttbbbbbttbbbbbf',
  'fbbttbbttbbbttbbbbbbbbbbbbttbbbbbttbbbbbttbbbbbf',
  'fbbbbbbbbbwbbbbbbbbbbbbbwbbbbbbbbbbbbbwbbbbbbbbf',
  'fbbbbbbbbmmmbbbbbbbbbbbmmmbbbbbbbbbbbmmmbbbbbbbf',
  'fMMMMMMMmmmmmMMMMMMMMMmmmmmMMMMMMMMMmmmmmMMMMMMf',
  'ffffffffffffffffffffffffffffffffffffffffffffffff',
])

const POSTER_SRV_L = { f: '#caa24b', b: '#1c1f29', t: '#f2e9d8', h: '#0d0d10' }
export const POSTER_SRV_SPRITE = P(POSTER_SRV_L, [
  'ffffffffffffffffffffffffffffffff',
  'fbbbbbbbbbbbbhhhhhhbbbbbbbbbbbbf',
  'fbbbbbbbbbbhhhhhhhhhhbbbbbbbbbbf',
  'fbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbf',
  'fbbbbbbbttttbttttbbbttbbttbbbbbf',
  'fbbbbbbbttttbttttbbbttbbttbbbbbf',
  'fbbbbbttbbbbbttbbttbttbbttbbbbbf',
  'fbbbbbttbbbbbttbbttbttbbttbbbbbf',
  'fbbbbbbbttbbbttttbbbttbbttbbbbbf',
  'fbbbbbbbttbbbttttbbbttbbttbbbbbf',
  'fbbbbbbbbbttbttbbttbbbttbbbbbbbf',
  'fbbbbbbbbbttbttbbttbbbttbbbbbbbf',
  'fbbbbbttttbbbttbbttbbbttbbbbbbbf',
  'fbbbbbttttbbbttbbttbbbttbbbbbbbf',
  'fbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbf',
  'ffffffffffffffffffffffffffffffff',
])

const CACTUS_L = { G: '#3f9a52', d: '#2c6e3a', r: '#c8703f', t: '#a85a30' }
export const CACTUS_SPRITE = P(CACTUS_L, [
  '................',
  '.......GG.......',
  '......GGGG......',
  '..G...GdGG......',
  '.GGG..GdGG..G...',
  '.GdG..GdGG.GG...',
  '.GdGGGGdGGGGG...',
  '.GGGGGdddGGGG...',
  '...GG.GdGG.GG...',
  '......GdGG......',
  '......GGGG......',
  '......GGGG......',
  '.....rrrrrr.....',
  '.....tttttt.....',
  '.....tttttt.....',
  '......tttt......',
])

const REDBUTTON_L = { K: '#14060a', r: '#7c130f', R: '#e2362b', h: '#ff9d8f' }
export const REDBUTTON_SPRITE = P(REDBUTTON_L, [
  '................',
  '................',
  '.....KKKKKK.....',
  '...KKrrrrrrKK...',
  '..KrrRRRRRRrrK..',
  '..KrRRRRRRRRrK..',
  '.KrRRRhhRRRRRrK.',
  '.KrRRhhhhRRRRrK.',
  '.KrRRRhhRRRRRrK.',
  '.KrRRRRRRRRRRrK.',
  '..KrRRRRRRRRrK..',
  '..KrrRRRRRRrrK..',
  '...KKrrrrrrKK...',
  '.....KKKKKK.....',
  '................',
  '................',
])

const RECLINER_L = { D: '#2e2014', l: '#7a5230', h: '#9a6c40', A: '#48321e' }
export const RECLINER_SPRITE = P(RECLINER_L, [
  '................',
  '................',
  '................',
  '....DDDDDDDD....',
  '...DhhhhhhhhD...',
  '..DAhhhhhhhhAD..',
  '..DAllllllllAD..',
  '..DAllllllllAD..',
  '..DAllllllllAD..',
  '..DAllllllllAD..',
  '..DAllllllllAD..',
  '.DAAllllllllAAD.',
  '.DAADDDDDDDDAAD.',
  '.DAADllllllDAAD.',
  '.DDDDllllllDDDD.',
  '...DDDDDDDDDD...',
])

const COUCH_L = { D: '#2a1d10', l: '#7a5230', h: '#9a6c40', A: '#48321e', s: '#5a3c22' }
export const COUCH_SPRITE = P(COUCH_L, [
  '................................',
  '................................',
  '................................',
  '...DDDDDDDDDDDDDDDDDDDDDDDDDD...',
  '.DhhhhhhhhhhhhhhhhhhhhhhhhhhhhD.',
  '.DAAlllllllllllsslllllllllllAAD.',
  '.DAAlllllllllllsslllllllllllAAD.',
  '.DAAlllllllllllsslllllllllllAAD.',
  '.DAAlllllllllllsslllllllllllAAD.',
  '.DAAlllllllllllsslllllllllllAAD.',
  '.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
  '.DAllllllllllllssllllllllllllAD.',
  '.DAllllllllllllssllllllllllllAD.',
  '..DDDDDDDDDDDDDDDDDDDDDDDDDDDD..',
  '...DDDDDDDDDDDDDDDDDDDDDDDDDD...',
  '................................',
])

const POSTER_BEARS_L = { f: '#06101f', n: '#0b162a', o: '#c83803', w: '#ffffff' }
export const POSTER_BEARS_SPRITE = P(POSTER_BEARS_L, [
  'ffffffffffffffffffffffffffffffff',
  'foooooooooooooooooooooooooooooof',
  'fnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnf',
  'fnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnf',
  'fnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnf',
  'fnnnnnoonnooonnonnoonnnoonnnnnnf',
  'fnnnnnonononnnonononononnnnnnnnf',
  'fnnnnnoonnoonnooonoonnnonnnnnnnf',
  'fnnnnnonononnnononononnnonnnnnnf',
  'fnnnnnoonnooonononononoonnnnnnnf',
  'fnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnf',
  'fnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnf',
  'fnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnf',
  'fnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnf',
  'foooooooooooooooooooooooooooooof',
  'ffffffffffffffffffffffffffffffff',
])

const BOARDROOM_TABLE_L = { E: '#5a3e0a', S: '#b8922e', L: '#caa647', D: '#a07828' }
export const BOARDROOM_TABLE_SPRITE = P(BOARDROOM_TABLE_L, [
  '................................................',
  '................................................',
  '..EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE..',
  '..ESSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSE..',
  '..ESLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLSE..',
  '..ESLSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSDSSSSSSLSE..',
  '..ESLSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSLSE..',
  '..ESLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLSE..',
  '..ESSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSE..',
  '..EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE..',
  '................................................',
  '................................................',
])

const HEADCHAIR_L = { K: '#15110c', c: '#3a2c1a', h: '#6a5436' }
export const HEADCHAIR_SPRITE = P(HEADCHAIR_L, [
  '................',
  '...KKKKKKKKKK...',
  '...KcchhhhccK...',
  '...KccccccccK...',
  '...KccccccccK...',
  '...KccccccccK...',
  '...KccccccccK...',
  '...KccccccccK...',
  '...KccccccccK...',
  '...KccccccccK...',
  '..KccccccccccK..',
  '..KccccccccccK..',
  '..KccccccccccK..',
  '..KKKKKKKKKKKK..',
  '................',
  '................',
])
