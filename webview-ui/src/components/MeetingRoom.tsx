/**
 * First-person boardroom. When you sit, the camera drops into YOUR eyes at the head of
 * the table — the team is seated down both sides in perspective, facing you. The active
 * speaker gets a spotlight + a clean speech bubble; Otto keeps the Minutes on the right.
 * Click a seat to direct your next message at that person; send any time (it queues).
 * Auto-runs ("give them the floor") or step-by-step ("steer it"). Same-origin /api/meeting.
 */
import { useState, useEffect, useRef, useCallback } from 'react'
import { MEETING_ROSTER } from './MeetingModal.js'

interface Turn { speaker: string; name: string; role: string; text: string; kind: string; to?: string[]; ts?: string }
const META = Object.fromEntries(MEETING_ROSTER.map((a) => [a.key, a]))

const KEYFRAMES = `
@keyframes roomIn { from { opacity: 0; transform: scale(1.12); } to { opacity: 1; transform: scale(1); } }
@keyframes bubbleIn { from { opacity: 0; transform: translateY(10px) scale(.92); } to { opacity: 1; transform: none; } }
@keyframes bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
@keyframes glowPulse { 0%,100% { opacity: .45; } 50% { opacity: .95; } }
@keyframes blink { 0%,80%,100% { opacity: .2; } 40% { opacity: 1; } }
@keyframes livePulse { 0%,100% { opacity: .35; transform: scale(.8); } 50% { opacity: 1; transform: scale(1); } }
@keyframes rowIn { from { opacity: 0; transform: translateX(8px); } to { opacity: 1; transform: none; } }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes popIn { from { opacity: 0; transform: scale(.9); } to { opacity: 1; transform: none; } }
`

function Face({ sprite, size, active, ring }: { sprite: number; size: number; active?: boolean; ring?: string }) {
  const S = size / 16
  return (
    <div style={{
      width: 16 * S, height: 17 * S,
      backgroundImage: `url(/assets/characters/char_${sprite}.png?v=4)`,
      backgroundRepeat: 'no-repeat', backgroundSize: `${112 * S}px ${96 * S}px`,
      backgroundPosition: '0px 0px', imageRendering: 'pixelated',
      borderRadius: 9, border: `3px solid ${ring || (active ? '#f5d142' : 'rgba(0,0,0,.4)')}`,
      boxShadow: active ? '0 0 26px rgba(245,209,66,.7)' : '0 6px 12px rgba(0,0,0,.45)',
      filter: active ? 'none' : 'brightness(.78)', transition: 'filter .25s, box-shadow .25s, border-color .25s',
    } as React.CSSProperties} />
  )
}

const Dots = () => (
  <span style={{ display: 'inline-flex', gap: 4, marginLeft: 2 }}>
    {[0, 1, 2].map((i) => <span key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#cfd2da', animation: `blink 1.2s ${i * 0.18}s infinite` }} />)}
  </span>
)

export function MeetingRoom({ attendees, onClose, minimized, onLeave, onRejoin }: { attendees: string[]; onClose: () => void; minimized: boolean; onLeave: () => void; onRejoin: () => void }) {
  const [started, setStarted] = useState(false)
  const [agenda, setAgenda] = useState('')
  const [mode, setMode] = useState<'floor' | 'steer'>('floor')
  const [history, setHistory] = useState<Turn[]>([])
  const [running, setRunning] = useState(false)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [input, setInput] = useState('')
  const [saving, setSaving] = useState<'saving' | 'saved' | null>(null)  // End-of-meeting "saving minutes…" overlay
  const endedRef = useRef(false)   // minimized (left the room) is owned by App now
  const serverMidRef = useRef<string | null>(null)   // set once the meeting is handed to the server to finish
  const [handedOff, setHandedOff] = useState(false)
  const [savedTitle, setSavedTitle] = useState('')
  const [savedEmailed, setSavedEmailed] = useState(false)
  const [emailFlag, setEmailFlag] = useState(false)      // ⭐ mark this meeting important → email me
  const [targets, setTargets] = useState<string[]>([])      // agents you clicked to direct your next message at (multi-select)
  const [nextUp, setNextUp] = useState<string | null>(null) // who's about to speak (shows dots by their name while they compose)
  const queueRef = useRef<{ wire: string; key: string | null }[]>([])  // messages queued while an agent is mid-turn
  const logRef = useRef<HTMLDivElement>(null)
  const histRef = useRef<Turn[]>([])
  histRef.current = history
  const present = attendees.filter((k) => META[k])
  const others = present.filter((k) => k !== 'brooks')
  const maxRank = Math.max(1, Math.ceil(others.length / 2) - 1)
  const lastTurn = history[history.length - 1]
  const activeKey = busy ? null : lastTurn?.speaker

  useEffect(() => { logRef.current?.scrollTo(0, logRef.current.scrollHeight) }, [history, busy])

  const step = useCallback(async (extra: Record<string, unknown> = {}) => {
    setBusy(true)
    try {
      const r = await fetch('/api/meeting', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agenda: agenda || "today's priorities", attendees: present, history: histRef.current, ...extra }),
      })
      const d = await r.json()
      const ts = new Date().toLocaleTimeString('en-US', { hour12: false })
      if (d.turns) setHistory((h) => [...h, ...d.turns.map((x: Turn) => ({ ...x, ts }))])
      else if (d.turn) setHistory((h) => [...h, { ...d.turn, ts }])
      if (d.done) { setDone(true); setRunning(false) }
    } catch { setRunning(false) }
    setBusy(false)
  }, [agenda, present])

  // Predict who speaks next (mirrors the /api/meeting flow: Otto → take → Improver-on-that-take → next take).
  const predictNext = useCallback(() => {
    const h = histRef.current
    if (h.length === 0 && present.includes('otto')) return 'otto'
    const takers = present.filter((k) => k !== 'otto' && k !== 'improver' && k !== 'brooks')
    const takes = h.filter((x) => x.kind === 'take')
    const improves = h.filter((x) => x.kind === 'bullets' || x.kind === 'pass')
    const last = h[h.length - 1]
    if (present.includes('improver') && last && last.kind === 'take' && improves.length < takes.length) return 'improver'
    const taken = takes.map((x) => x.speaker)
    const pending = takers.filter((k) => !taken.includes(k))
    if (pending.length) return pending[0]
    return null
  }, [present])

  // Auto-run loop (floor mode): keep stepping while running, not busy, not done — UNLESS the server
  // has taken over (handed off), in which case the server drives it and we just poll.
  useEffect(() => {
    if (!started || !running || busy || done || serverMidRef.current) return
    const t = setTimeout(() => { setNextUp(predictNext()); step() }, 650)
    return () => clearTimeout(t)
  }, [started, running, busy, done, history, step, predictNext])

  // Hand the meeting to the SERVER so it keeps running when Brooks leaves / backgrounds the tab,
  // finishes on its own, then walks the team home. The browser loop pauses when hidden; the server doesn't.
  const handOff = useCallback(async () => {
    if (serverMidRef.current || endedRef.current) return
    setRunning(false)
    const h = histRef.current
    const orders = h.filter((x) => x.speaker === 'brooks' && x.to && x.to.length).map((x) => ({ agents: x.to, text: x.text }))
    try {
      const r = await fetch('/api/meeting_auto', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agenda: agenda || "today's priorities", attendees: present, history: h, orders, email: emailFlag }),
      })
      const d = await r.json()
      if (d.ok && d.mid) { serverMidRef.current = d.mid; setHandedOff(true) }
    } catch { /* fall back to client loop */ }
  }, [agenda, present, emailFlag])

  // Once handed off: poll the server transcript; when it ends, the server has already saved minutes +
  // flagged Otto, so we just sync the final transcript and send everyone home.
  useEffect(() => {
    if (!handedOff || !serverMidRef.current) return
    let stop = false
    const poll = async () => {
      if (stop) return
      try {
        const d = await (await fetch('/api/meeting_run/' + serverMidRef.current)).json()
        if (Array.isArray(d.turns)) setHistory(d.turns)
        if (d.status === 'ended') { endedRef.current = true; setDone(true); onClose(); return }
      } catch { /* keep polling */ }
      if (!stop) setTimeout(poll, 2500)
    }
    poll()
    return () => { stop = true }
  }, [handedOff, onClose])

  // Switching browser tabs hides the page → the client loop would pause. Hand off to the server instead.
  useEffect(() => {
    const onVis = () => { if (document.hidden && started && mode === 'floor' && !done && !serverMidRef.current) handOff() }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [started, mode, done, handOff])

  // Drain the message queue one at a time as turns finish (send any time; multi-target).
  useEffect(() => {
    if (busy || !started || queueRef.current.length === 0) return
    const m = queueRef.current.shift()!
    setNextUp(m.key)
    step({ userMessage: m.wire })
  }, [busy, started, step])

  const begin = (m: 'floor' | 'steer') => { setMode(m); setStarted(true); if (m === 'floor') setRunning(true); else { setNextUp(predictNext()); step() } }
  const useTasks = async () => {
    try {
      const d = await (await fetch('/api/agent_tasks?persona=vector')).json()
      const titles = (d.cards || []).slice(0, 6).map((c: { title: string }) => c.title).join('; ')
      if (titles) setAgenda('Our open tasks: ' + titles)
    } catch { /* ignore */ }
  }
  const sendMsg = () => {
    const t = input.trim(); if (!t) return
    setInput(''); setRunning(false)
    // One wire-message per selected agent (each gets a turn to respond); none selected → the room/Otto.
    const fallback = present.includes('otto') ? 'otto' : present.filter((k) => k !== 'brooks')[0] || null
    const items = targets.length ? targets.map((k) => ({ wire: `${META[k].name}, ${t}`, key: k })) : [{ wire: t, key: fallback }]
    setHistory((h) => [...h, { speaker: 'brooks', name: 'You', role: targets.length ? `→ ${targets.map((k) => META[k].name).join(', ')}` : 'CEO', text: t, kind: 'ceo', to: targets.length ? [...targets] : undefined }])
    setTargets([])
    queueRef.current.push(...items)
    if (!busy) { const m = queueRef.current.shift(); if (m) { setNextUp(m.key); step({ userMessage: m.wire }) } }
  }
  const clickBullet = (b: string) => { if (busy) return; setRunning(false); setDone(false); setNextUp(present.filter((k) => k !== 'improver' && k !== 'brooks')[0] || null); step({ bullet: b }) }

  // Leave the room: the team keeps meeting on their own, finishes, then walks back to their desks.
  // (App walks the CEO back to his couch and shows the office; the agents stay seated here.)
  const leave = () => {
    if (!started) begin('floor')
    else setMode('floor')
    handOff()       // server finishes the meeting on its own while Brooks is away
    onLeave()
  }
  // Quietly wrap up once they're done discussing (no overlay) → saves minutes, dispatches orders, walks them home.
  const quietEnd = () => {
    if (endedRef.current) return
    if (serverMidRef.current) { endedRef.current = true; onClose(); return }  // server already finalized
    endedRef.current = true
    const h = histRef.current
    if (h.some((x) => x.speaker !== 'brooks')) {
      const orders = h.filter((x) => x.speaker === 'brooks' && x.to && x.to.length).map((x) => ({ agents: x.to, text: x.text }))
      fetch('/api/meeting_end', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agenda: agenda || "today's priorities", attendees: present, history: h, orders, email: emailFlag }) }).catch(() => {})
    }
    onClose()  // walks everyone back to their desks
  }
  // While backgrounded: when the team finishes discussing, auto-wrap and send them home.
  useEffect(() => { if (minimized && done && !endedRef.current) quietEnd() }, [minimized, done])

  // End the meeting: save Otto's minutes (title + summary + next steps → wiki, logs, Kanban for orders), then close.
  const endAndSave = async () => {
    if (saving) return
    if (serverMidRef.current) {   // server owns it — tell it to wrap up now, then close
      fetch('/api/meeting_stop/' + serverMidRef.current, { method: 'POST' }).catch(() => {})
      endedRef.current = true; onClose(); return
    }
    const h = histRef.current
    if (!h.some((x) => x.speaker !== 'brooks')) { onClose(); return }  // nothing happened → just leave
    const orders = h.filter((x) => x.speaker === 'brooks' && x.to && x.to.length).map((x) => ({ agents: x.to, text: x.text }))
    setSaving('saving')
    try {
      const r = await fetch('/api/meeting_end', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agenda: agenda || "today's priorities", attendees: present, history: h, orders, email: emailFlag }) })
      const d = await r.json().catch(() => ({}))
      setSavedTitle(d?.title || '')
      setSavedEmailed(!!d?.important)
    } catch { /* still close */ }
    setSaving('saved')
    setTimeout(onClose, 1400)
  }

  // Backgrounded: small pill in the corner; the office is visible behind it.
  if (minimized) {
    return (
      <div onClick={onRejoin} title="Rejoin the meeting"
        style={{ position: 'absolute', bottom: 16, right: 16, zIndex: 95, background: '#11141d', border: '1px solid #2a2f3d',
          borderRadius: 12, padding: '10px 14px', cursor: 'pointer', boxShadow: '0 8px 24px rgba(0,0,0,.55)',
          color: '#e7e7ea', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'system-ui, sans-serif' }}>
        <span className="pixel-agents-pulse" style={{ width: 8, height: 8, borderRadius: '50%', background: done ? '#f5d142' : '#34d399' }} />
        🗣 {done ? 'Wrapping up — they’re heading back…' : 'Team is meeting…'} <span style={{ color: '#9aa0ad' }}>tap to rejoin</span>
      </div>
    )
  }

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 90, display: 'flex', flexDirection: 'column', background: '#06070a', fontFamily: 'system-ui, sans-serif', animation: 'roomIn .5s ease-out' }}>
      <style>{KEYFRAMES}</style>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 18px', borderBottom: '1px solid #1b1e27', background: 'linear-gradient(180deg,#11141d,#0c0e14)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#e7e7ea', fontSize: 14, minWidth: 0 }}>
          {started && running && <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#34d399', animation: 'livePulse 1.4s infinite', flexShrink: 0 }} />}
          {started
            ? <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><b style={{ color: '#f5d142' }}>Agenda</b> · <span style={{ color: '#aeb4c2' }}>{agenda || "today's priorities"}</span></span>
            : <span style={{ color: '#9aa0ad' }}>🪑 You're at the head of the table — your team is seated, facing you.</span>}
        </div>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          {started && (mode === 'floor'
            ? <button onClick={() => setRunning((r) => !r)} style={btn('#1c1f29', '#cfd2da')}>{running ? '⏸ Pause' : (done ? '↻ Resume' : '▶ Resume')}</button>
            : <button onClick={() => { setNextUp(predictNext()); step() }} disabled={busy} style={btn('#1d2942', '#cfe0ff', !busy)}>{busy ? '…' : '⤵ Next speaker'}</button>)}
          {started && <button onClick={() => setEmailFlag((f) => !f)} title="Mark important → email me the minutes + deliverables once the team finishes"
            style={btn(emailFlag ? '#3a2f12' : '#1c1f29', emailFlag ? '#f5d142' : '#cfd2da')}>{emailFlag ? '★ Will email' : '☆ Email me'}</button>}
          <button onClick={leave} title="Leave — the team keeps meeting, finishes, then walks back to their desks" style={btn('#16231a', '#a7f3c8')}>⮌ Leave (they keep going)</button>
          <button onClick={endAndSave} disabled={!!saving} style={btn('#2a1416', '#f3b1b1', !saving)}>{saving ? 'Saving…' : '✕ End meeting'}</button>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {/* ===== The room ===== */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden',
          background: 'radial-gradient(ellipse 130% 90% at 50% 20%, #384057 0%, #1a1f2e 46%, #090b11 100%)' }}>
          {/* soft vignette for depth */}
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', boxShadow: 'inset 0 0 200px 60px rgba(0,0,0,.55)' }} />

          {/* far wall whiteboard with the agenda */}
          <div style={{ position: 'absolute', top: '6%', left: '50%', transform: 'translateX(-50%)', width: '24%', minWidth: 170,
            background: '#f6f5f0', border: '4px solid #545b69', borderRadius: 6, padding: '7px 10px', textAlign: 'center', boxShadow: '0 10px 26px rgba(0,0,0,.5)' }}>
            <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: 1.5, color: '#a07320' }}>AGENDA</div>
            <div style={{ fontSize: 12, color: '#1c1e26', fontWeight: 600, lineHeight: 1.3, maxHeight: 44, overflow: 'hidden' }}>{agenda || "Today's priorities"}</div>
          </div>

          {/* the boardroom table */}
          <div style={{ position: 'absolute', left: '50%', top: '37%', transform: 'translateX(-50%)', width: '66%', height: '55%',
            background: 'linear-gradient(180deg, #2e3650 0%, #1b2030 55%, #11141e 100%)',
            clipPath: 'polygon(35% 0%, 65% 0%, 96% 100%, 4% 100%)',
            boxShadow: 'inset 0 2px 0 rgba(255,255,255,.08), 0 24px 60px rgba(0,0,0,.55)' }} />
          {/* near edge — your side */}
          <div style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '94%', height: 30,
            background: 'linear-gradient(180deg, #353d52, #1a1f2d)', borderTop: '2px solid rgba(255,255,255,.09)' }} />
          <div style={{ position: 'absolute', bottom: 6, left: '50%', transform: 'translateX(-50%)', fontSize: 10.5, fontWeight: 800, color: '#7e879b', letterSpacing: 1.5 }}>▼ YOU · HEAD OF THE TABLE</div>

          {/* seated team */}
          {others.map((k, i) => {
            const a = META[k]; const side = i % 2 === 0 ? -1 : 1; const rank = Math.floor(i / 2)
            const d = rank / maxRank
            const scale = 1 - 0.4 * d
            const top = 60 - 40 * d
            const inset = 21 + 21 * d
            const left = side < 0 ? inset : 100 - inset
            const active = activeKey === k
            const targeted = targets.includes(k)
            const soon = busy && nextUp === k
            return (
              <div key={k} onClick={() => started && setTargets((ts) => ts.includes(k) ? ts.filter((x) => x !== k) : [...ts, k])} title={started ? `Direct your next message at ${a.name} (click more to add)` : undefined}
                style={{ position: 'absolute', left: `${left}%`, top: `${top}%`, transform: 'translate(-50%,-50%)', zIndex: targeted ? 55 : 30 - rank, textAlign: 'center', cursor: started ? 'pointer' : 'default' }}>
                {/* spotlight behind active speaker (amber, or orange when the Improver butts in) */}
                {active && <div style={{ position: 'absolute', left: '50%', top: '36%', transform: 'translate(-50%,-50%)', width: 175 * scale, height: 175 * scale, borderRadius: '50%', background: `radial-gradient(circle, ${k === 'improver' ? 'rgba(245,158,11,.34)' : 'rgba(245,209,66,.32)'}, transparent 68%)`, animation: 'glowPulse 2.2s ease-in-out infinite', pointerEvents: 'none' }} />}
                {active && lastTurn && lastTurn.kind !== 'pass' && lastTurn.text && <Bubble side={side} text={lastTurn.text} accent={k === 'improver' ? '#f59e0b' : '#f5d142'} label={k === 'improver' ? '💡 IMPROVER · sharpening this idea' : undefined} />}
                {targeted && <div style={{ position: 'absolute', top: -15, left: '50%', transform: 'translateX(-50%)', background: '#3b82f6', color: '#fff', fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 10, whiteSpace: 'nowrap', zIndex: 70 }}>talking to ▾</div>}
                <div style={{ transform: active ? 'scale(1.13)' : 'none', transition: 'transform .28s ease-out' }}>
                  <div style={{ animation: active ? 'bob 2.6s ease-in-out infinite' : 'none' }}>
                    <Face sprite={a.sprite} size={92 * scale} active={active} ring={targeted ? '#3b82f6' : undefined} />
                  </div>
                </div>
                <div style={{ marginTop: 6, display: 'inline-flex', alignItems: 'center', gap: 5, background: targeted ? '#1d3157' : (soon ? '#2a2410' : 'rgba(13,15,21,.85)'), border: `1px solid ${targeted ? '#3b82f6' : (soon ? '#b88a1e' : '#2b3040')}`, borderRadius: 6, padding: '2px 8px',
                  fontSize: Math.max(9, 11.5 * scale), fontWeight: 700, color: active ? '#f5d142' : (soon ? '#f0d68a' : '#cfd2da'), whiteSpace: 'nowrap', boxShadow: '0 4px 8px rgba(0,0,0,.3)' }}>
                  <span>{a.name} <span style={{ color: '#6f7686', fontWeight: 500 }}>· {a.title}</span></span>
                  {soon && <Dots />}
                </div>
              </div>
            )
          })}

          {busy && <div style={{ position: 'absolute', bottom: 42, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 8, color: '#cfd2da', fontSize: 13, fontWeight: 600, background: 'rgba(12,14,20,.82)', padding: '7px 14px', borderRadius: 22, border: '1px solid #2b3040' }}>the room is thinking<Dots /></div>}

          {/* setup overlay — sits in the room */}
          {!started && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: '7%', background: 'linear-gradient(180deg, rgba(6,7,10,0) 38%, rgba(6,7,10,.78) 100%)' }}>
              <div style={{ background: '#11141d', border: '1px solid #2a2f3d', borderRadius: 16, padding: 20, width: 'min(660px,94vw)', boxShadow: '0 24px 60px rgba(0,0,0,.65)' }}>
                <div style={{ color: '#fff', fontSize: 18, fontWeight: 800, marginBottom: 12, textAlign: 'center' }}>What's on the agenda?</div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                  <input value={agenda} onChange={(e) => setAgenda(e.target.value)} placeholder="e.g. plan the Looper Deluxe launch — or just give them the floor"
                    onKeyDown={(e) => { if (e.key === 'Enter') begin('floor') }}
                    style={{ flex: 1, background: '#0f1014', border: '1px solid #2a2e3a', color: '#e7e7ea', borderRadius: 9, padding: '12px 14px', fontSize: 15 }} />
                  <button onClick={useTasks} style={btn('#1c1f29', '#cfd2da')}>Use my tasks</button>
                </div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                  <button onClick={() => begin('floor')} style={btn('#e2362b', '#fff')}>▶ Give them the floor</button>
                  <button onClick={() => begin('steer')} style={btn('#1d2942', '#cfe0ff')}>🎮 Steer it myself</button>
                </div>
                <div style={{ color: '#6f7686', fontSize: 12, textAlign: 'center', marginTop: 9 }}>No agenda needed — they'll open on today's priorities.</div>
              </div>
            </div>
          )}
        </div>

        {/* ===== Minutes ===== */}
        <aside style={{ width: 380, flexShrink: 0, background: '#faf8f2', borderLeft: '1px solid #000', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #ddd8c8', background: '#eceadd', fontWeight: 800, color: '#3a3526', fontSize: 13, letterSpacing: .4 }}>📝 MINUTES <span style={{ fontWeight: 500, color: '#8a8268' }}>· kept by Otto</span></div>
          <div ref={logRef} style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {history.length === 0 && <div style={{ color: '#9a927a', fontSize: 13, fontStyle: 'italic' }}>Minutes will appear here as the meeting unfolds…</div>}
            {history.map((t, i) => {
              if (t.kind === 'pass' || !t.text) return null   // Improver had nothing useful — stays quiet
              const sprite = META[t.speaker]?.sprite
              const isYou = t.speaker === 'brooks'
              const nameColor = isYou ? '#1f4d8a' : t.speaker === 'improver' ? '#a05a00' : '#3a3526'
              return (
                <div key={i} style={{ animation: i === history.length - 1 ? 'rowIn .3s ease-out' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
                    {sprite !== undefined
                      ? <Face sprite={sprite} size={22} />
                      : <div style={{ width: 23, height: 24, borderRadius: 7, background: '#1f4d8a', color: '#fff', fontSize: 10, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>YOU</div>}
                    <div style={{ fontSize: 14, fontWeight: 800, color: nameColor }}>{t.name}{t.role ? <span style={{ fontWeight: 500, color: '#857c64' }}> · {t.role}</span> : ''}</div>
                    {t.ts && <div style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 600, color: '#a59a7d', fontVariantNumeric: 'tabular-nums' }}>{t.ts}</div>}
                  </div>
                  {t.kind === 'bullets'
                    ? <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {t.text.split('\n').filter((l) => l.trim().startsWith('-')).map((l, j) => (
                          <div key={j} onClick={() => clickBullet(l.replace(/^[-\s]+/, ''))} title="Click → the team debates this"
                            style={{ cursor: 'pointer', background: '#fff7e0', border: '1px solid #d8b65a', color: '#4a3608', borderRadius: 8, padding: '9px 12px', fontSize: 15, lineHeight: 1.5, fontWeight: 500, transition: 'background .15s' }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = '#ffefc2')} onMouseLeave={(e) => (e.currentTarget.style.background = '#fff7e0')}>
                            💡 {l.replace(/^[-\s]+/, '')}
                          </div>
                        ))}
                      </div>
                    : <div style={{ background: isYou ? '#d4e4f7' : '#ffffff', border: '1px solid #d2ccba', borderRadius: 10, padding: '12px 14px', color: '#0d0f14', fontSize: 16.5, lineHeight: 1.68, fontWeight: 500 }}>{t.text}</div>}
                </div>
              )
            })}
            {done && !busy && <div style={{ color: '#8a8268', fontSize: 12.5, textAlign: 'center', fontStyle: 'italic', marginTop: 4 }}>Floor is open — jump in below, or tap a 💡 to make them debate it.</div>}
          </div>
        </aside>
      </div>

      {/* Your input */}
      {started && <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 12, borderTop: '1px solid #1b1e27', background: 'linear-gradient(0deg,#11141d,#0c0e14)', flexWrap: 'wrap' }}>
        {targets.map((k) => <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#1d3157', border: '1px solid #3b82f6', borderRadius: 20, padding: '6px 11px', color: '#cfe0ff', fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap' }}>
          → {META[k]?.name}<span onClick={() => setTargets((ts) => ts.filter((x) => x !== k))} style={{ cursor: 'pointer', color: '#9ab4dd' }}>✕</span>
        </div>)}
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') sendMsg() }}
          placeholder={targets.length ? `Message ${targets.map((k) => META[k]?.name).join(', ')}…` : 'Jump in any time — give a directive, or click people to talk to them…'}
          style={{ flex: '1 1 200px', background: '#0f1014', border: '1px solid #2a2e3a', color: '#e7e7ea', borderRadius: 9, padding: '12px 14px', fontSize: 15 }} />
        <button onClick={sendMsg} style={btn('#3b82f6', '#fff')}>{busy ? 'Queue ▸' : (targets.length > 1 ? `Send to ${targets.length}` : 'Send')}</button>
      </div>}

      {/* "Saving minutes…" confirmation when you End the meeting */}
      {saving && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 120, background: 'rgba(6,7,10,.86)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#11141d', border: '1px solid #2a2f3d', borderRadius: 16, padding: '28px 34px', textAlign: 'center', boxShadow: '0 24px 60px rgba(0,0,0,.6)', animation: 'popIn .25s ease-out', minWidth: 300 }}>
            {saving === 'saving' ? (
              <>
                <div style={{ width: 34, height: 34, margin: '0 auto 14px', border: '3px solid #2a2f3d', borderTopColor: '#f5d142', borderRadius: '50%', animation: 'spin .8s linear infinite' }} />
                <div style={{ color: '#fff', fontWeight: 800, fontSize: 16 }}>Saving minutes…</div>
                <div style={{ color: '#9aa0ad', fontSize: 13, marginTop: 5 }}>Otto is writing up the summary &amp; next steps</div>
              </>
            ) : (
              <>
                <div style={{ fontSize: 34, marginBottom: 6, color: '#34d399' }}>✓</div>
                <div style={{ color: '#34d399', fontWeight: 800, fontSize: 16 }}>Minutes saved</div>
                {savedTitle && <div style={{ color: '#e7e7ea', fontSize: 13.5, marginTop: 7, maxWidth: 320 }}>“{savedTitle}”</div>}
                <div style={{ color: '#6f7686', fontSize: 12, marginTop: 7 }}>On the right war-room board &amp; the Agent Meetings tab</div>
                {savedEmailed && <div style={{ color: '#f5d142', fontSize: 12, marginTop: 6 }}>★ Important — emailing you the minutes + deliverables once the team finishes</div>}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

/** Readable speech bubble above the active speaker, tail pointing down toward them. */
function Bubble({ side, text, accent, label }: { side: number; text: string; accent: string; label?: string }) {
  return (
    <div style={{ position: 'absolute', bottom: '112%', left: side < 0 ? '0%' : 'auto', right: side > 0 ? '0%' : 'auto',
      minWidth: 210, maxWidth: 320, zIndex: 60, animation: 'bubbleIn .26s ease-out' }}>
      {label && <div style={{ display: 'inline-block', background: accent, color: '#1a1300', fontSize: 10.5, fontWeight: 800, padding: '2px 8px', borderRadius: 7, marginBottom: 4, letterSpacing: .3 }}>{label}</div>}
      <div style={{ background: '#fcfbf7', border: `2px solid ${accent}`, borderRadius: 13, padding: '10px 13px',
        color: '#1a1c22', fontSize: 14.5, lineHeight: 1.45, textAlign: 'left', boxShadow: '0 12px 30px rgba(0,0,0,.55)',
        maxHeight: 168, overflowY: 'auto' }}>{text}</div>
      <div style={{ position: 'absolute', bottom: -7, left: side < 0 ? 30 : 'auto', right: side > 0 ? 30 : 'auto',
        width: 14, height: 14, background: '#fcfbf7', borderRight: `2px solid ${accent}`, borderBottom: `2px solid ${accent}`, transform: 'rotate(45deg)' }} />
    </div>
  )
}

function btn(bg: string, color: string, enabled = true): React.CSSProperties {
  return { background: enabled ? bg : '#2a2e38', color: enabled ? color : '#6b7280', border: 'none', borderRadius: 9, padding: '11px 16px', fontSize: 14, fontWeight: 700, cursor: enabled ? 'pointer' : 'default' }
}
