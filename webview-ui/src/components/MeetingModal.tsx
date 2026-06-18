/**
 * Full-screen "Call a Meeting" picker. Shows every exec agent as a bitmoji + name +
 * title with a checkbox (all checked by default). "Start Meeting" sends the checked
 * agents to the war-room table. Triggered by clicking the red button (obj:callmeeting).
 */
import { useState, useEffect } from 'react'

export interface RosterAgent { key: string; name: string; title: string; sprite: number }

// Mirrors agents.json (name / role / sprite). Keep in sync if the roster changes.
export const MEETING_ROSTER: RosterAgent[] = [
  { key: 'dalio',    name: 'Dalio',    title: 'Referee / Council Chair', sprite: 1 },
  { key: 'buffett',  name: 'Buffett',  title: 'Capital & Risk-First',    sprite: 2 },
  { key: 'taleb',    name: 'Taleb',    title: 'Tail-Risk Adversary',     sprite: 0 },
  { key: 'musk',     name: 'Musk',     title: 'Bold Builder',            sprite: 3 },
  { key: 'karpathy', name: 'Karpathy', title: 'Empirical Maker',         sprite: 5 },
  { key: 'grove',    name: 'Grove',    title: 'Operator',                sprite: 7 },
  { key: 'yunus',    name: 'Yunus',    title: 'Humanitarian',            sprite: 4 },
]

function Bitmoji({ sprite }: { sprite: number }) {
  // Show the face (top-left head of the 112x96 sheet) cropped into a square.
  const S = 6
  return (
    <div style={{
      width: 16 * S, height: 17 * S, margin: '0 auto 8px',
      backgroundImage: `url(/assets/characters/char_${sprite}.png?v=6)`,
      backgroundRepeat: 'no-repeat',
      backgroundSize: `${112 * S}px ${96 * S}px`,
      backgroundPosition: '0px 0px',
      imageRendering: 'pixelated',
      borderRadius: 12, border: '2px solid #2c3140', backgroundColor: '#0c0d12',
    } as React.CSSProperties} />
  )
}

export function MeetingModal({ onClose, onStart }: { onClose: () => void; onStart: (keys: string[]) => void }) {
  const [checked, setChecked] = useState<Set<string>>(new Set(MEETING_ROSTER.map((a) => a.key)))
  const toggle = (k: string) => setChecked((prev) => {
    const n = new Set(prev); n.has(k) ? n.delete(k) : n.add(k); return n
  })
  const count = checked.size
  // Enter starts the meeting (with whoever's checked); Esc cancels.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') { e.preventDefault(); if (checked.size > 0) onStart([...checked]) }
      else if (e.key === 'Escape') { e.preventDefault(); onClose() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [checked, onStart, onClose])
  return (
    <div
      style={{ position: 'absolute', inset: 0, zIndex: 80, background: 'rgba(8,9,13,0.92)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}
      onClick={onClose}
    >
      <div onClick={(e) => e.stopPropagation()} style={{ width: 'min(900px, 96%)', textAlign: 'center' }}>
        <div style={{ fontSize: 30, fontWeight: 800, color: '#fff', marginBottom: 4 }}>📋 Call a Meeting</div>
        <div style={{ fontSize: 14, color: '#9aa0ad', marginBottom: 22 }}>
          Everyone's invited — uncheck anyone you want to leave out, then start.
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
          {MEETING_ROSTER.map((a) => {
            const on = checked.has(a.key)
            return (
              <div key={a.key} onClick={() => toggle(a.key)}
                style={{ cursor: 'pointer', background: on ? '#19222e' : '#121319',
                  border: `2px solid ${on ? '#3b82f6' : '#23262f'}`, borderRadius: 14, padding: '14px 8px 10px',
                  position: 'relative', transition: 'all .1s', opacity: on ? 1 : 0.55 }}>
                <div style={{ position: 'absolute', top: 8, right: 10, width: 20, height: 20, borderRadius: 5,
                  border: `2px solid ${on ? '#3b82f6' : '#3a3f4c'}`, background: on ? '#3b82f6' : 'transparent',
                  color: '#fff', fontSize: 13, lineHeight: '17px', fontWeight: 800 }}>{on ? '✓' : ''}</div>
                <Bitmoji sprite={a.sprite} />
                <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>{a.name}</div>
                <div style={{ fontSize: 11.5, color: '#8a909c' }}>{a.title}</div>
              </div>
            )
          })}
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button onClick={onClose} style={{ background: '#1c1f29', color: '#cfd2da', border: '1px solid #2a2e3a',
            borderRadius: 9, padding: '11px 18px', fontSize: 14, cursor: 'pointer' }}>Cancel</button>
          <button onClick={() => onStart([...checked])} disabled={count === 0}
            style={{ background: count ? '#e2362b' : '#3a2a2a', color: '#fff', border: 'none', borderRadius: 9,
              padding: '11px 22px', fontSize: 14, fontWeight: 800, cursor: count ? 'pointer' : 'default' }}>
            Start Meeting ({count}) →
          </button>
        </div>
      </div>
    </div>
  )
}
