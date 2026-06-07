/**
 * HTML overlay over the office canvas: a yellow ring when an agent is WORKING a task,
 * a red ring + "!" bubble when they're DONE / have something for Brooks. Positions follow
 * each persona character (ids 1000–2999) every frame. Driven by /api/attention + /api/team_status.
 */
import { useState, useEffect } from 'react'
import type { OfficeState } from '../office/engine/officeState.js'
import { TILE_SIZE, CharacterState } from '../office/types.js'

export function AgentStatusOverlay({ officeState, containerRef, zoom, panRef, agentFlags }: {
  officeState: OfficeState
  containerRef: React.RefObject<HTMLDivElement | null>
  zoom: number
  panRef: React.RefObject<{ x: number; y: number }>
  agentFlags: Record<number, 'working' | 'needsyou'>
}) {
  const [, setTick] = useState(0)
  useEffect(() => {
    let raf = 0
    const tick = () => { setTick((n) => n + 1); raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const el = containerRef.current
  if (!el) return null
  const rect = el.getBoundingClientRect()
  const dpr = window.devicePixelRatio || 1
  const canvasW = Math.round(rect.width * dpr)
  const canvasH = Math.round(rect.height * dpr)
  const layout = officeState.getLayout()
  const mapW = layout.cols * TILE_SIZE * zoom
  const mapH = layout.rows * TILE_SIZE * zoom
  const offX = Math.floor((canvasW - mapW) / 2) + Math.round(panRef.current.x)
  const offY = Math.floor((canvasH - mapH) / 2) + Math.round(panRef.current.y)

  const ids = Array.from(officeState.characters.keys()).filter((id) => id >= 1000 && id < 3000)
  return (
    <>
      {ids.map((id) => {
        const flag = agentFlags[id]
        if (!flag) return null
        const ch = officeState.characters.get(id)
        if (!ch) return null
        const sit = ch.state === CharacterState.TYPE ? 6 : 0
        const sx = (offX + ch.x * zoom) / dpr
        const cy = (offY + (ch.y + sit - 12) * zoom) / dpr
        const hy = (offY + (ch.y + sit - 24) * zoom) / dpr
        const color = flag === 'needsyou' ? '#ef4444' : '#eab308'
        return (
          <div key={id} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 40 }}>
            <div className="pixel-agents-pulse" style={{
              position: 'absolute', left: sx, top: cy, transform: 'translate(-50%,-50%)',
              width: 22 * zoom / dpr, height: 28 * zoom / dpr, borderRadius: '50%', border: `2px solid ${color}`,
              boxShadow: `0 0 ${flag === 'needsyou' ? 16 : 11}px ${flag === 'needsyou' ? 'rgba(239,68,68,.8)' : 'rgba(234,179,8,.6)'}`,
            }} />
            {flag === 'needsyou' && (
              <div className="pixel-agents-pulse" style={{
                position: 'absolute', left: sx, top: hy - 18, transform: 'translateX(-50%)',
                minWidth: 18, height: 18, padding: '0 4px', background: '#ef4444', color: '#fff',
                fontWeight: 800, fontSize: 13, lineHeight: '18px', textAlign: 'center', borderRadius: 9,
                boxShadow: '0 2px 6px rgba(0,0,0,.5)',
              }}>!</div>
            )}
          </div>
        )
      })}
    </>
  )
}
