/**
 * Slide-in panel opened by clicking an interactive office object (uid "obj:*").
 * Each object maps to one of Brooks's existing dashboard tools, embedded by URL.
 * Add a new interactive object = add one entry to OBJECTS + place furniture with
 * that uid in the layout generator. That's the whole extension cost.
 */
import { useState, useEffect, useRef } from 'react'
import { ProjectsPanel } from './ProjectsPanel.js'
import { useIsNarrow } from '../hooks/useIsNarrow.js'

interface ObjDef {
  title: string
  /** Build the embed URL from the current host (tools live on sibling tailnet ports). */
  url: () => string
  accent: string
}

const host = () => `${location.protocol}//${location.hostname}`

export const OBJECTS: Record<string, ObjDef> = {
  // obj:projects is handled by an early-return in ObjectPanel (native React panel, no iframe).
  // Listed here so OBJECTS is a complete source of truth for all interactive office objects.
  // NOTE: all URLs must be HTTPS (same protocol as the pixel-agents HTTPS host) to avoid mixed-content blocks.
  // Dashboard pages (agent.html, voice.html, etc.) live on nginx port 80 → HTTPS 443 (no port in URL).
  // Kanban HTTPS = :8192, Terminal HTTPS = :8683, AdStudio HTTPS = :8199.
  'obj:projects': { title: '📂 Projects', url: () => '#', accent: '#6366f1' },
  'obj:kanban':   { title: '📋 Kanban Board', url: () => `${host()}:8192/kanban`,    accent: '#6366f1' },
  'obj:meetings': { title: '🗓 Meeting Log',   url: () => `${host()}/#meetings`, accent: '#eab308' },
  'obj:agentmeetings': { title: '🤖 Agent Meetings', url: () => `${host()}/agentmeetings.html`, accent: '#e2362b' },
  'obj:ops':      { title: '🖥 Server Room', url: () => `${host()}/ops.html`, accent: '#34d399' },
  'obj:terminal': { title: '🖥 Terminal',      url: () => `${host()}:8683/`,          accent: '#22c55e' },
  'obj:voice':    { title: '🎙 Voice',         url: () => `${host()}/voice.html`, accent: '#ec4899' },
  'obj:memory':   { title: '📚 Memory / Library', url: () => `${host()}/#wiki`,  accent: '#14b8a6' },
  'obj:studio':   { title: '🎸 Gig Pipeline',  url: () => `${host()}:8192/kanban?board=gigs`, accent: '#c084fc' },
  'obj:adstudio': { title: '🎵 Ad Studio',     url: () => `${host()}:8199/`, accent: '#c084fc' },
  'obj:improver': { title: '🛠 The Improver',  url: () => `${host()}/improver.html`, accent: '#f59e0b' },
  'obj:cal':      { title: '🍊 UT Academic Calendar (2026–27)', url: () => 'https://registrar.utk.edu/calendar/academic-calendars/', accent: '#ff8200' },
  'obj:music':    { title: '🎵 Music', url: () => 'https://looperdeluxe.github.io/looperdeluxe/', accent: '#f5d142' },
  'obj:markets':  { title: '📈 Markets', url: () => `${host()}/markets.html`, accent: '#34d399' },
  'obj:trackers': { title: '📊 Trackers', url: () => `${host()}/#tracker`, accent: '#60a5fa' },
}

export function ObjectPanel({ objId, onClose }: { objId: string; onClose: () => void }) {
  const narrow = useIsNarrow()
  // Stable cache-buster: computed once when this panel mounts, stays the same across re-renders.
  // Appended to agent.html URLs so the browser never serves a stale cached version.
  const cacheBust = useRef(Date.now()).current
  // Per-agent accent: fetched once when an agent desk opens so the panel border matches the
  // agent's real brand color rather than always falling back to grey (#94a3b8).
  const [agentAccent, setAgentAccent] = useState('#94a3b8')
  useEffect(() => {
    if (!objId.startsWith('obj:agent_')) return
    const key = objId.slice('obj:agent_'.length)
    fetch('/api/agents').then((r) => r.json()).then((data) => {
      const a = (data.agents || {})[key]
      if (a?.accent) setAgentAccent(a.accent)
    }).catch(() => {})
  }, [objId])
  // Projects board → the native React panel (no iframe). Pass narrow so ProjectsPanel shares
  // the already-computed value instead of registering its own duplicate matchMedia listener.
  if (objId === 'obj:projects') return <ProjectsPanel onClose={onClose} narrow={narrow} />
  // Agent desks are dynamic: obj:agent_<key> → that agent's profile dashboard.
  let def = OBJECTS[objId]
  if (!def && objId.startsWith('obj:agent_')) {
    const key = objId.slice('obj:agent_'.length)
    def = {
      title: '🧑‍💼 ' + key.charAt(0).toUpperCase() + key.slice(1),
      url: () => `${host()}/agent.html?persona=${key}&_=${cacheBust}`,
      accent: agentAccent,   // real per-agent color, fetched from /api/agents on mount
    }
  }
  if (!def) return null
  const isAgent = objId.startsWith('obj:agent_')
  return (
    <div
      style={{
        position: 'absolute', inset: 0, zIndex: 60,
        background: 'rgba(0,0,0,0.45)', display: 'flex',
        justifyContent: narrow ? 'center' : (isAgent ? 'center' : 'flex-end'),
        alignItems: narrow ? 'stretch' : (isAgent ? 'center' : 'stretch'),
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: narrow ? '100%' : (isAgent ? 'min(700px, 94%)' : 'min(820px, 80%)'),
          height: narrow ? '100%' : (isAgent ? 'min(580px, 88vh)' : '100%'),
          background: '#15161c',
          border: narrow ? 'none' : (isAgent ? `2px solid ${def.accent}` : undefined),
          borderLeft: narrow ? 'none' : (isAgent ? `2px solid ${def.accent}` : `3px solid ${def.accent}`),
          borderRadius: narrow ? 0 : (isAgent ? 12 : 0),
          overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
          boxShadow: '0 12px 40px rgba(0,0,0,0.55)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 14px', background: '#1d1f29', borderBottom: `2px solid ${def.accent}`,
          color: '#fff', fontSize: 15, fontWeight: 600,
        }}>
          <span>{def.title}</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <a
              href={def.url()}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                background: 'transparent', color: def.accent, border: `1px solid ${def.accent}`,
                borderRadius: 4, cursor: 'pointer', fontSize: 13, lineHeight: 1,
                padding: '3px 8px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center',
              }}
              title="Open in new tab"
            >↗</a>
            <button
              onClick={onClose}
              style={{
                background: 'transparent', color: '#aaa', border: '1px solid #444',
                borderRadius: 4, cursor: 'pointer', fontSize: 16, lineHeight: 1, padding: '2px 9px',
              }}
              title="Close (Esc)"
            >✕</button>
          </div>
        </div>
        <iframe
          src={def.url()}
          title={def.title}
          style={{ flex: 1, width: '100%', border: 'none', background: '#0f1014' }}
        />
      </div>
    </div>
  )
}
