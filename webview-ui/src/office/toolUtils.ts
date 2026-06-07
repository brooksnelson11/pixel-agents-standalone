/** Map status prefixes back to tool names for animation selection */
export const STATUS_TO_TOOL: Record<string, string> = {
  'Reading': 'Read',
  'Searching': 'Grep',
  'Globbing': 'Glob',
  'Fetching': 'WebFetch',
  'Searching web': 'WebSearch',
  'Writing': 'Write',
  'Editing': 'Edit',
  'Running': 'Bash',
  'Task': 'Task',
}

export function extractToolName(status: string): string | null {
  for (const [prefix, tool] of Object.entries(STATUS_TO_TOOL)) {
    if (status.startsWith(prefix)) return tool
  }
  const first = status.split(/[\s:]/)[0]
  return first || null
}

import { ZOOM_DEFAULT_DPR_FACTOR, ZOOM_MIN, ZOOM_MAX } from '../constants.js'

/** Compute a default integer zoom level (device pixels per sprite pixel).
 *  Agent Center loads at 3× so Brooks doesn't have to zoom in every time. */
export function defaultZoom(): number {
  void ZOOM_DEFAULT_DPR_FACTOR; void ZOOM_MIN
  return Math.min(ZOOM_MAX, 3)
}
