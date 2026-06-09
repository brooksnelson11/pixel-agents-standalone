/**
 * Projects — the report dashboard, opened from the Projects board in the top-left Kanban room.
 *
 * A "project" = one run the team did for Brooks (a workflow, a team meeting, or a solo task), read
 * from /api/projects (which enriches the saved meeting/workflow records). Three-way slider up top:
 *   TEAM (default) · INDIVIDUAL · ALL — filter by how the work was done.
 * Each card shows a smart title, date/time, and the profile faces of ONLY the agents who worked it.
 * Click a card → a clean report: the recommendation/synthesis up top, every agent involved with a
 * 2-sentence blurb (click their face to expand the full thing they did), then "Next steps for you"
 * with the multiple options. Native panel — no iframe — so it stays fast and on-theme.
 */
import { useState, useEffect, useCallback, useRef } from 'react'

const ACCENT = '#6366f1'   // indigo — matches the Kanban room this lives in

interface AgentMeta { key: string; name: string; accent: string; role: string; sprite: number }
interface ProjectCard {
  file: string; kind: string; scope: 'team' | 'individual'; title: string
  date: string; time: string; agents: AgentMeta[]; summary: string
  n_steps: number; n_done: number; n_working: number; next_for: string[]
}
interface TranscriptTurn { name: string; role: string; text: string }
interface Outcome { who: string; status: string; task: string; result: string }
interface NextStep { who: string; text: string }
interface ProjectDetail {
  title: string; date: string; time: string; agenda: string; attendees: string[]
  summary: string; next_steps: NextStep[]; outcomes: Outcome[]; transcript: TranscriptTurn[]
}

const KEYFRAMES = `
@keyframes projIn { from { opacity: 0; transform: scale(1.04); } to { opacity: 1; transform: none; } }
@keyframes cardIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@keyframes spin { to { transform: rotate(360deg); } }
`

/** The agent's actual profile face (pixel sprite sheet, first frame), ringed in their accent. */
function AgentFace({ sprite, size, accent, onClick, title }: { sprite: number; size: number; accent: string; onClick?: () => void; title?: string }) {
  const S = size / 16
  return (
    <div
      title={title}
      onClick={onClick}
      style={{
        width: 16 * S, height: 17 * S, flex: '0 0 auto',
        backgroundImage: `url(/assets/characters/char_${sprite}.png?v=4)`,
        backgroundRepeat: 'no-repeat', backgroundSize: `${112 * S}px ${96 * S}px`,
        backgroundPosition: '0px 0px', imageRendering: 'pixelated',
        borderRadius: 8, border: `2px solid ${accent}`,
        boxShadow: `0 2px 8px rgba(0,0,0,.4)`,
        cursor: onClick ? 'pointer' : 'default',
      } as React.CSSProperties}
    />
  )
}

const fmtWhen = (date: string, time: string) => [date, time].filter(Boolean).join(' · ')

export function ProjectsPanel({ onClose, narrow: narrowProp }: { onClose: () => void; narrow?: boolean }) {
  // narrow can be passed from ObjectPanel (avoids a second matchMedia listener since ProjectsPanel
  // is only ever mounted through ObjectPanel). Falls back to a local calculation if used standalone.
  const narrow = narrowProp !== undefined ? narrowProp : (typeof window !== 'undefined' && window.innerWidth <= 760)
  const [scope, setScope] = useState<'team' | 'individual' | 'all'>('team')
  const [projects, setProjects] = useState<ProjectCard[]>([])
  const [styleMap, setStyleMap] = useState<Record<string, AgentMeta>>({})
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [openFile, setOpenFile] = useState<string | null>(null)
  const [detail, setDetail] = useState<ProjectDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  // Detail cache: meeting files don't change — skip the refetch on repeated open of the same card.
  const detailCache = useRef<Map<string, ProjectDetail>>(new Map())

  // Load the project list + the agent roster (name → accent/sprite, for the detail view).
  useEffect(() => {
    let alive = true
    Promise.all([
      fetch('/api/projects').then((r) => r.json()),
      fetch('/api/agents').then((r) => r.json()).catch(() => ({ agents: {} })),
    ]).then(([pj, ag]) => {
      if (!alive) return
      setProjects(pj.projects || [])
      const m: Record<string, AgentMeta> = {}
      for (const [key, a] of Object.entries(ag.agents || {}) as [string, any][]) {
        const meta: AgentMeta = { key, name: a.name || key, accent: a.accent || '#94a3b8', role: a.role || '', sprite: a.sprite ?? 0 }
        m[key.toLowerCase()] = meta; m[(a.name || key).toLowerCase()] = meta
      }
      setStyleMap(m); setLoading(false)
    }).catch(() => { if (alive) { setLoading(false); setLoadError(true) } })
    return () => { alive = false }
  }, [])

  const openProject = useCallback((file: string) => {
    setOpenFile(file); setExpanded({})
    // Return cached detail immediately — no spinner, no re-fetch for the same meeting file.
    const cached = detailCache.current.get(file)
    if (cached) { setDetail(cached); setDetailLoading(false); return }
    setDetail(null); setDetailLoading(true)
    fetch(`/api/agent_meeting?file=${encodeURIComponent(file)}`)
      .then((r) => r.json())
      .then((d) => {
        const resolved = d && !d.error ? d : null
        if (resolved) detailCache.current.set(file, resolved)
        setDetail(resolved); setDetailLoading(false)
      })
      .catch(() => setDetailLoading(false))
  }, [])

  const [limited, setLimited] = useState(true)   // show 3 most recent by default
  const filtered = projects.filter((p) => scope === 'all' || p.scope === scope)
  const displayed = limited ? filtered.slice(0, 3) : filtered
  const counts = {
    team: projects.filter((p) => p.scope === 'team').length,
    individual: projects.filter((p) => p.scope === 'individual').length,
    all: projects.length,
  }

  return (
    <div
      style={{ position: 'absolute', inset: 0, zIndex: 60, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
      onClick={onClose}
    >
      <style>{KEYFRAMES}</style>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: narrow ? '100%' : 'min(940px, 95%)', height: narrow ? '100%' : 'min(88vh, 760px)',
          background: '#15161c', border: narrow ? 'none' : `2px solid ${ACCENT}`,
          borderRadius: narrow ? 0 : 14, overflow: 'hidden',
          display: 'flex', flexDirection: 'column', boxShadow: '0 16px 50px rgba(0,0,0,.6)',
          animation: 'projIn .18s ease-out',
        }}
      >
        {/* Header: title · slider · close (wraps on narrow so the slider gets a full row) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: narrow ? 8 : 14, flexWrap: narrow ? 'wrap' : 'nowrap', padding: narrow ? '11px 13px' : '12px 16px', background: '#1d1f29', borderBottom: `2px solid ${ACCENT}` }}>
          <span style={{ color: '#fff', fontSize: narrow ? 17 : 16, fontWeight: 700, whiteSpace: 'nowrap' }}>📂 Projects</span>
          {!openFile && (
            <div style={{ display: 'flex', background: '#0e0f15', border: '1px solid #2a2d3a', borderRadius: 9, padding: 3, gap: 2, order: narrow ? 3 : 0, width: narrow ? '100%' : 'auto' }}>
              {([['team', `Team (${counts.team})`], ['individual', `Individual (${counts.individual})`], ['all', `All (${counts.all})`]] as const).map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => { setScope(k); setLimited(true) }}
                  style={{
                    border: 'none', borderRadius: 7, cursor: 'pointer', padding: narrow ? '9px 8px' : '5px 13px',
                    flex: narrow ? 1 : '0 0 auto', fontSize: narrow ? 14 : 13.5, fontWeight: 600, transition: 'all .15s',
                    background: scope === k ? ACCENT : 'transparent',
                    color: scope === k ? '#fff' : '#9aa0b4',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <div style={{ flex: 1 }} />
          {openFile && (
            <button onClick={() => { setOpenFile(null); setDetail(null) }} style={backBtn}>← All projects</button>
          )}
          <button onClick={onClose} title="Close (Esc)" style={{ background: 'transparent', color: '#aaa', border: '1px solid #444', borderRadius: 5, cursor: 'pointer', fontSize: 16, lineHeight: 1, padding: '3px 10px' }}>✕</button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
          {!openFile && <ProjectList loading={loading} loadError={loadError} items={displayed} allCount={filtered.length} limited={limited} setLimited={setLimited} scope={scope} onOpen={openProject} />}
          {openFile && <ProjectReport loading={detailLoading} detail={detail} file={openFile} styleMap={styleMap} expanded={expanded} setExpanded={setExpanded} />}
        </div>
      </div>
    </div>
  )
}

function Spinner() {
  return <div style={{ width: 22, height: 22, border: '3px solid #2a2d3a', borderTopColor: ACCENT, borderRadius: '50%', animation: 'spin .8s linear infinite', margin: '40px auto' }} />
}

function ProjectList({ loading, loadError, items, allCount, limited, setLimited, scope, onOpen }: {
  loading: boolean; loadError: boolean; items: ProjectCard[]; allCount: number
  limited: boolean; setLimited: (v: boolean) => void; scope: string; onOpen: (f: string) => void
}) {
  if (loading) return <Spinner />
  if (loadError) {
    return (
      <div style={{ textAlign: 'center', color: '#f87171', marginTop: 56, fontSize: 16 }}>
        Couldn't load projects — API may be down.<br />
        <span style={{ fontSize: 14, color: '#6a6f82' }}>Check that command-center-api is running and refresh.</span>
      </div>
    )
  }
  if (!items.length && allCount === 0) {
    return (
      <div style={{ textAlign: 'center', color: '#6a6f82', marginTop: 56, fontSize: 17 }}>
        No {scope === 'all' ? '' : scope + ' '}projects yet.<br />
        <span style={{ fontSize: 14 }}>Delegate a task to the team and it'll show up here.</span>
      </div>
    )
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
      {items.map((p, i) => (
        <div
          key={p.file}
          onClick={() => onOpen(p.file)}
          style={{
            background: '#1b1d27', border: '1px solid #2a2d3a', borderRadius: 12, padding: '15px 17px',
            cursor: 'pointer', transition: 'border-color .15s, transform .1s', animation: `cardIn .2s ${Math.min(i, 8) * 0.03}s both`,
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = ACCENT }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = '#2a2d3a' }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 13 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 5 }}>
                <span style={pill(p.scope === 'team' ? ACCENT : '#34d399')}>{p.scope === 'team' ? 'TEAM' : 'SOLO'}</span>
                <span style={{ color: '#fff', fontSize: 17, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</span>
              </div>
              <div style={{ color: '#828aa0', fontSize: 13, marginBottom: 8 }}>{fmtWhen(p.date, p.time)}</div>
              {p.summary && <div style={{ color: '#aab0c2', fontSize: 14, lineHeight: 1.55 }}>{p.summary}</div>}
            </div>
            {/* Faces of ONLY the agents who worked this project */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 7 }}>
              <div style={{ display: 'flex', gap: 5 }}>
                {p.agents.slice(0, 5).map((a) => <AgentFace key={a.key} sprite={a.sprite} size={36} accent={a.accent} title={`${a.name} · ${a.role}`} />)}
              </div>
              {(p.n_done > 0 || p.n_steps > 0) && (
                <div style={{ display: 'flex', gap: 7, fontSize: 12 }}>
                  {p.n_done > 0 && <span style={{ color: '#34d399' }}>✓ {p.n_done} done</span>}
                  {p.n_steps > 0 && <span style={{ color: '#f5d142' }}>↗ {p.n_steps} next</span>}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
      {/* "See all N projects" / "Show less" toggle */}
      {allCount > 3 && (
        <button
          onClick={() => setLimited(!limited)}
          style={{ background: 'transparent', border: `1px solid ${ACCENT}55`, borderRadius: 8, color: ACCENT, fontSize: 13.5, padding: '8px 0', cursor: 'pointer', marginTop: 2 }}
        >
          {limited ? `See all ${allCount} projects →` : '↑ Show 3 most recent'}
        </button>
      )}
    </div>
  )
}

function ProjectReport({ loading, detail, file, styleMap, expanded, setExpanded }: {
  loading: boolean; detail: ProjectDetail | null; file: string; styleMap: Record<string, AgentMeta>
  expanded: Record<string, boolean>; setExpanded: (f: (e: Record<string, boolean>) => Record<string, boolean>) => void
}) {
  if (loading) return <Spinner />
  if (!detail) return <div style={{ textAlign: 'center', color: '#6a6f82', marginTop: 56, fontSize: 16 }}>Couldn't load this project.</div>

  const meta = (who: string): AgentMeta => styleMap[(who || '').toLowerCase()] || { key: who, name: who, accent: '#94a3b8', role: '', sprite: 0 }

  // Gather what each agent did: their transcript turns + any delivered outcome, keyed by name.
  const byAgent: Record<string, { name: string; role: string; turns: string[]; outcome?: Outcome }> = {}
  for (const t of detail.transcript || []) {
    const k = t.name.toLowerCase()
    if (!byAgent[k]) byAgent[k] = { name: t.name, role: t.role, turns: [] }
    if (t.text) byAgent[k].turns.push(t.text)
  }
  for (const o of detail.outcomes || []) {
    const k = (o.who || '').toLowerCase()
    if (!byAgent[k]) byAgent[k] = { name: o.who, role: '', turns: [] }
    byAgent[k].outcome = o
  }
  const agents = Object.values(byAgent)

  const firstSentences = (text: string, n = 2) => {
    // Avoid lookbehind regex (/(?<=[.!?])\s+/) — not supported on Safari < 16.4 / iOS 15.
    // Instead: temporarily mark sentence boundaries, then split on the marker.
    const parts = (text || '').trim().replace(/([.!?])\s+/g, '$1\x00').split('\x00').filter(Boolean)
    return parts.slice(0, n).join(' ')
  }

  return (
    <div style={{ animation: 'cardIn .18s both' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 4 }}>
        <h2 style={{ color: '#fff', fontSize: 22, margin: 0, flex: 1, lineHeight: 1.3 }}>{detail.title}</h2>
        {/* PDF download — server generates a structured report (title · summary · agent findings · next steps) */}
        <a
          href={`/api/project_pdf?file=${encodeURIComponent(file)}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ flexShrink: 0, background: '#1d1f2d', border: '1px solid #3a3d4a', borderRadius: 7, color: '#aab0c2', fontSize: 12.5, padding: '6px 11px', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}
          title="Download this project as a formatted PDF report"
        >
          📄 PDF
        </a>
      </div>
      <div style={{ color: '#828aa0', fontSize: 14, marginBottom: 18 }}>{fmtWhen(detail.date, detail.time)}{detail.agenda ? ` · ${detail.agenda}` : ''}</div>

      {/* Recommendation / synthesis up top */}
      {detail.summary && (
        <div style={{ background: '#191b24', border: `1px solid ${ACCENT}55`, borderLeft: `3px solid ${ACCENT}`, borderRadius: 9, padding: '14px 16px', marginBottom: 20 }}>
          <div style={{ color: ACCENT, fontSize: 12.5, fontWeight: 700, letterSpacing: '.05em', marginBottom: 7 }}>RECOMMENDATION</div>
          <div style={{ color: '#dfe3ee', fontSize: 15.5, lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>{detail.summary}</div>
        </div>
      )}

      {/* The team — each agent, blurb + click-to-expand */}
      <div style={{ color: '#9aa0b4', fontSize: 12.5, fontWeight: 700, letterSpacing: '.05em', marginBottom: 10 }}>THE TEAM</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
        {agents.map((ag) => {
          const m = meta(ag.name)
          const full = [...ag.turns, ag.outcome?.result ? `\n${ag.outcome.result}` : ''].filter(Boolean).join('\n\n')
          const blurb = firstSentences(ag.turns.join(' ') || ag.outcome?.result || '', 2)
          const isOpen = !!expanded[ag.name]
          return (
            <div key={ag.name} style={{ background: '#1b1d27', border: '1px solid #2a2d3a', borderRadius: 10, padding: '13px 15px' }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', cursor: 'pointer' }} onClick={() => setExpanded((e) => ({ ...e, [ag.name]: !e[ag.name] }))}>
                <AgentFace sprite={m.sprite} size={42} accent={m.accent} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ color: '#fff', fontSize: 16, fontWeight: 600 }}>{m.name}</span>
                    {m.role && <span style={{ color: m.accent, fontSize: 12.5 }}>{m.role}</span>}
                    {ag.outcome?.status === 'done' && <span style={{ color: '#34d399', fontSize: 12 }}>✓ delivered</span>}
                  </div>
                  <div style={{ color: '#aab0c2', fontSize: 14.5, lineHeight: 1.55, marginTop: 4 }}>
                    {blurb || <span style={{ color: '#6a6f82' }}>(no summary)</span>}
                  </div>
                </div>
                <span style={{ color: '#6a6f82', fontSize: 13, transform: isOpen ? 'rotate(90deg)' : 'none', transition: 'transform .15s', marginTop: 5, flexShrink: 0 }}>▶</span>
              </div>
              {isOpen && full && (
                <div style={{ color: '#cdd2e0', fontSize: 14, lineHeight: 1.65, marginTop: 11, paddingTop: 11, borderTop: '1px solid #2a2d3a', whiteSpace: 'pre-wrap' }}>
                  {full}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Next steps for you — the options */}
      {detail.next_steps && detail.next_steps.length > 0 && (
        <>
          <div style={{ color: '#9aa0b4', fontSize: 12.5, fontWeight: 700, letterSpacing: '.05em', marginBottom: 10 }}>NEXT STEPS FOR YOU</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {detail.next_steps.map((s, i) => {
              const m = meta(s.who)
              return (
                <div key={i} style={{ display: 'flex', gap: 11, alignItems: 'center', background: '#191b24', border: '1px solid #2a2d3a', borderRadius: 9, padding: '11px 14px' }}>
                  <span style={{ width: 26, height: 26, flex: '0 0 auto', borderRadius: '50%', background: m.accent, color: '#fff', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                  <div style={{ flex: 1 }}>
                    <span style={{ color: '#dfe3ee', fontSize: 15, lineHeight: 1.55 }}>{s.text}</span>
                    {s.who && <span style={{ color: m.accent, fontSize: 12.5, marginLeft: 8 }}>— {m.name}</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

const backBtn: React.CSSProperties = { background: 'transparent', color: '#aab0c2', border: '1px solid #3a3d4a', borderRadius: 6, cursor: 'pointer', fontSize: 12.5, padding: '4px 11px' }
const pill = (c: string): React.CSSProperties => ({ background: c + '22', color: c, border: `1px solid ${c}66`, borderRadius: 5, fontSize: 11, fontWeight: 700, letterSpacing: '.04em', padding: '3px 7px', flex: '0 0 auto' })
