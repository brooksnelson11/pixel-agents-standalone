/**
 * Per-agent desk nameplates — name baked in a compact 3x5 font, centered on a
 * brass plaque (2x1). No overflow, no floating text. Generated.
 */
import type { SpriteData } from '../types.js'

function P(legend: Record<string,string>, rows: string[]): SpriteData {
  return rows.map((r) => Array.from(r, (ch) => (ch === '.' ? '' : legend[ch] ?? '')))
}

export const NP_VECTOR_SPRITE: SpriteData = P({ D: '#3a2c18', B: '#e9cf86', b: '#c9a24b', s: '#9c7a2f', E: '#2a1d08' }, [
  '................................',
  '................................',
  '.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
  '.DBBBBBBBBBBBBBBBBBBBBBBBBBBBBD.',
  '.DbbbbbbbbbbbbbbbbbbbbbbbbbbbbD.',
  '.DbbEbEbEEEbbEEbEEEbbEbbEEbbbbD.',
  '.DbbEbEbEbbbEbbbbEbbEbEbEbEbbbD.',
  '.DbbEbEbEEbbEbbbbEbbEbEbEEbbbbD.',
  '.DbbbEbbEbbbEbbbbEbbEbEbEbEbbbD.',
  '.DbbbEbbEEEbbEEbbEbbbEbbEbEbbbD.',
  '.DssssssssssssssssssssssssssssD.',
  '.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
  '....DD....................DD....',
  '................................',
  '................................',
  '................................',
])

export const NP_OTTO_SPRITE: SpriteData = P({ D: '#3a2c18', B: '#e9cf86', b: '#c9a24b', s: '#9c7a2f', E: '#2a1d08' }, [
  '................................',
  '................................',
  '.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
  '.DBBBBBBBBBBBBBBBBBBBBBBBBBBBBD.',
  '.DbbbbbbbbbbbbbbbbbbbbbbbbbbbbD.',
  '.DbbbbbbbEbbEEEbEEEbbEbbbbbbbbD.',
  '.DbbbbbbEbEbbEbbbEbbEbEbbbbbbbD.',
  '.DbbbbbbEbEbbEbbbEbbEbEbbbbbbbD.',
  '.DbbbbbbEbEbbEbbbEbbEbEbbbbbbbD.',
  '.DbbbbbbbEbbbEbbbEbbbEbbbbbbbbD.',
  '.DssssssssssssssssssssssssssssD.',
  '.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
  '....DD....................DD....',
  '................................',
  '................................',
  '................................',
])

export const NP_STERLING_SPRITE: SpriteData = P({ D: '#3a2c18', B: '#e9cf86', b: '#c9a24b', s: '#9c7a2f', E: '#2a1d08' }, [
  '................................',
  '................................',
  '.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
  '.DBBBBBBBBBBBBBBBBBBBBBBBBBBBBD.',
  '.DbbbbbbbbbbbbbbbbbbbbbbbbbbbbD.',
  '.EEbEEEbEEEbEEbbEbbbEEEbEbEbbEE.',
  'EDbbbEbbEbbbEbEbEbbbbEbbEEEbEbD.',
  '.EbbbEbbEEbbEEbbEbbbbEbbEEEbEbE.',
  '.DEbbEbbEbbbEbEbEbbbbEbbEEEbEbE.',
  'EEbbbEbbEEEbEbEbEEEbEEEbEbEbbEE.',
  '.DssssssssssssssssssssssssssssD.',
  '.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
  '....DD....................DD....',
  '................................',
  '................................',
  '................................',
])

export const NP_IRIS_SPRITE: SpriteData = P({ D: '#3a2c18', B: '#e9cf86', b: '#c9a24b', s: '#9c7a2f', E: '#2a1d08' }, [
  '................................',
  '................................',
  '.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
  '.DBBBBBBBBBBBBBBBBBBBBBBBBBBBBD.',
  '.DbbbbbbbbbbbbbbbbbbbbbbbbbbbbD.',
  '.DbbbbbbEEEbEEbbEEEbbEEbbbbbbbD.',
  '.DbbbbbbbEbbEbEbbEbbEbbbbbbbbbD.',
  '.DbbbbbbbEbbEEbbbEbbbEbbbbbbbbD.',
  '.DbbbbbbbEbbEbEbbEbbbbEbbbbbbbD.',
  '.DbbbbbbEEEbEbEbEEEbEEbbbbbbbbD.',
  '.DssssssssssssssssssssssssssssD.',
  '.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
  '....DD....................DD....',
  '................................',
  '................................',
  '................................',
])

export const NP_ATLAS_SPRITE: SpriteData = P({ D: '#3a2c18', B: '#e9cf86', b: '#c9a24b', s: '#9c7a2f', E: '#2a1d08' }, [
  '................................',
  '................................',
  '.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
  '.DBBBBBBBBBBBBBBBBBBBBBBBBBBBBD.',
  '.DbbbbbbbbbbbbbbbbbbbbbbbbbbbbD.',
  '.DbbbbbEbbEEEbEbbbbEbbbEEbbbbbD.',
  '.DbbbbEbEbbEbbEbbbEbEbEbbbbbbbD.',
  '.DbbbbEEEbbEbbEbbbEEEbbEbbbbbbD.',
  '.DbbbbEbEbbEbbEbbbEbEbbbEbbbbbD.',
  '.DbbbbEbEbbEbbEEEbEbEbEEbbbbbbD.',
  '.DssssssssssssssssssssssssssssD.',
  '.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
  '....DD....................DD....',
  '................................',
  '................................',
  '................................',
])

export const NP_IMPROVER_SPRITE: SpriteData = P({ D: '#3a2c18', B: '#e9cf86', b: '#c9a24b', s: '#9c7a2f', E: '#2a1d08' }, [
  '................................',
  '................................',
  '.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
  '.DBBBBBBBBBBBBBBBBBBBBBBBBBBBBD.',
  '.DbbbbbbbbbbbbbbbbbbbbbbbbbbbbD.',
  'EEEbEbEbEEbbEEbbbEbbEbEbEEEbEED.',
  '.EbbEEEbEbEbEbEbEbEbEbEbEbbbEbE.',
  '.EbbEEEbEEbbEEbbEbEbEbEbEEbbEED.',
  '.EbbEbEbEbbbEbEbEbEbbEbbEbbbEbE.',
  'EEEbEbEbEbbbEbEbbEbbbEbbEEEbEbE.',
  '.DssssssssssssssssssssssssssssD.',
  '.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
  '....DD....................DD....',
  '................................',
  '................................',
  '................................',
])

export const NP_CADENCE_SPRITE: SpriteData = P({ D: '#3a2c18', B: '#e9cf86', b: '#c9a24b', s: '#9c7a2f', E: '#2a1d08' }, [
  '................................',
  '................................',
  '.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
  '.DBBBBBBBBBBBBBBBBBBBBBBBBBBBBD.',
  '.DbbbbbbbbbbbbbbbbbbbbbbbbbbbbD.',
  '.DbEEbbEbbEEbbEEEbEbEbbEEbEEEbD.',
  '.DEbbbEbEbEbEbEbbbEEEbEbbbEbbbD.',
  '.DEbbbEEEbEbEbEEbbEEEbEbbbEEbbD.',
  '.DEbbbEbEbEbEbEbbbEEEbEbbbEbbbD.',
  '.DbEEbEbEbEEbbEEEbEbEbbEEbEEEbD.',
  '.DssssssssssssssssssssssssssssD.',
  '.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
  '....DD....................DD....',
  '................................',
  '................................',
  '................................',
])

export const NP_BROOKS_SPRITE: SpriteData = P({ D: '#3a2c18', B: '#e9cf86', b: '#c9a24b', s: '#9c7a2f', E: '#2a1d08' }, [
  '................................',
  '................................',
  '.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
  '.DBBBBBBBBBBBBBBBBBBBBBBBBBBBBD.',
  '.DbbbbbbbbbbbbbbbbbbbbbbbbbbbbD.',
  '.DbbEEbbEEbbbEbbbEbbEbEbbEEbbbD.',
  '.DbbEbEbEbEbEbEbEbEbEbEbEbbbbbD.',
  '.DbbEEbbEEbbEbEbEbEbEEbbbEbbbbD.',
  '.DbbEbEbEbEbEbEbEbEbEbEbbbEbbbD.',
  '.DbbEEbbEbEbbEbbbEbbEbEbEEbbbbD.',
  '.DssssssssssssssssssssssssssssD.',
  '.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
  '....DD....................DD....',
  '................................',
  '................................',
  '................................',
])

export const NAMEPLATES = [
  { key: 'nameplate_vector', sprite: NP_VECTOR_SPRITE },
  { key: 'nameplate_otto', sprite: NP_OTTO_SPRITE },
  { key: 'nameplate_sterling', sprite: NP_STERLING_SPRITE },
  { key: 'nameplate_iris', sprite: NP_IRIS_SPRITE },
  { key: 'nameplate_atlas', sprite: NP_ATLAS_SPRITE },
  { key: 'nameplate_improver', sprite: NP_IMPROVER_SPRITE },
  { key: 'nameplate_cadence', sprite: NP_CADENCE_SPRITE },
  { key: 'nameplate_brooks', sprite: NP_BROOKS_SPRITE },
]
