import { useState, useCallback, useRef } from 'react'
import { OfficeState } from './office/engine/officeState.js'
import { OfficeCanvas } from './office/components/OfficeCanvas.js'
import { ToolOverlay } from './office/components/ToolOverlay.js'
import { EditorToolbar } from './office/editor/EditorToolbar.js'
import { EditorState } from './office/editor/editorState.js'
import { EditTool } from './office/types.js'
import { isRotatable } from './office/layout/furnitureCatalog.js'
import { vscode } from './vscodeApi.js'
import { useExtensionMessages } from './hooks/useExtensionMessages.js'
import { PULSE_ANIMATION_DURATION_SEC } from './constants.js'
import { useEditorActions } from './hooks/useEditorActions.js'
import { useEditorKeyboard } from './hooks/useEditorKeyboard.js'
import { ZoomControls } from './components/ZoomControls.js'
import { BottomToolbar } from './components/BottomToolbar.js'
import { DebugView } from './components/DebugView.js'
import { ObjectPanel } from './components/ObjectPanel.js'
import { AgentProfilePanel } from './components/AgentProfilePanel.js'
import { MeetingModal } from './components/MeetingModal.js'
import { MeetingRoom } from './components/MeetingRoom.js'
import { AgentStatusOverlay } from './components/AgentStatusOverlay.js'
import { useEffect } from 'react'

// Game state lives outside React — updated imperatively by message handlers
const officeStateRef = { current: null as OfficeState | null }
const editorState = new EditorState()

function getOfficeState(): OfficeState {
  if (!officeStateRef.current) {
    officeStateRef.current = new OfficeState()
  }
  return officeStateRef.current
}

const actionBarBtnStyle: React.CSSProperties = {
  padding: '4px 10px',
  fontSize: '22px',
  background: 'var(--pixel-btn-bg)',
  color: 'var(--pixel-text-dim)',
  border: '2px solid transparent',
  borderRadius: 0,
  cursor: 'pointer',
}

const actionBarBtnDisabled: React.CSSProperties = {
  ...actionBarBtnStyle,
  opacity: 'var(--pixel-btn-disabled-opacity)',
  cursor: 'default',
}

function EditActionBar({ editor, editorState: es }: { editor: ReturnType<typeof useEditorActions>; editorState: EditorState }) {
  const [showResetConfirm, setShowResetConfirm] = useState(false)

  const undoDisabled = es.undoStack.length === 0
  const redoDisabled = es.redoStack.length === 0

  return (
    <div
      style={{
        position: 'absolute',
        top: 8,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 'var(--pixel-controls-z)',
        display: 'flex',
        gap: 4,
        alignItems: 'center',
        background: 'var(--pixel-bg)',
        border: '2px solid var(--pixel-border)',
        borderRadius: 0,
        padding: '4px 8px',
        boxShadow: 'var(--pixel-shadow)',
      }}
    >
      <button
        style={undoDisabled ? actionBarBtnDisabled : actionBarBtnStyle}
        onClick={undoDisabled ? undefined : editor.handleUndo}
        title="Undo (Ctrl+Z)"
      >
        Undo
      </button>
      <button
        style={redoDisabled ? actionBarBtnDisabled : actionBarBtnStyle}
        onClick={redoDisabled ? undefined : editor.handleRedo}
        title="Redo (Ctrl+Y)"
      >
        Redo
      </button>
      <button
        style={actionBarBtnStyle}
        onClick={editor.handleSave}
        title="Save layout"
      >
        Save
      </button>
      {!showResetConfirm ? (
        <button
          style={actionBarBtnStyle}
          onClick={() => setShowResetConfirm(true)}
          title="Reset to last saved layout"
        >
          Reset
        </button>
      ) : (
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <span style={{ fontSize: '22px', color: 'var(--pixel-reset-text)' }}>Reset?</span>
          <button
            style={{ ...actionBarBtnStyle, background: 'var(--pixel-danger-bg)', color: '#fff' }}
            onClick={() => { setShowResetConfirm(false); editor.handleReset() }}
          >
            Yes
          </button>
          <button
            style={actionBarBtnStyle}
            onClick={() => setShowResetConfirm(false)}
          >
            No
          </button>
        </div>
      )}
    </div>
  )
}

function App() {
  const editor = useEditorActions(getOfficeState, editorState)

  const isEditDirty = useCallback(() => editor.isEditMode && editor.isDirty, [editor.isEditMode, editor.isDirty])

  const { agents, selectedAgent, agentTools, agentStatuses, subagentTools, subagentCharacters, layoutReady, loadedAssets, workspaceFolders } = useExtensionMessages(getOfficeState, editor.setLastSavedLayout, isEditDirty)

  const [isDebugMode, setIsDebugMode] = useState(false)
  const [openObj, setOpenObj] = useState<string | null>(null)
  const [profileAgent, setProfileAgent] = useState<string | null>(null)
  const [meetingOpen, setMeetingOpen] = useState(false)
  const [meetingRoomKeys, setMeetingRoomKeys] = useState<string[] | null>(null)
  const [meetingMinimized, setMeetingMinimized] = useState(false)   // left the room; team keeps meeting
  const [agentFlags, setAgentFlags] = useState<Record<number, 'working' | 'needsyou'>>({})  // office highlights
  const personaMapRef = useRef<Record<number, string>>({})
  const deskSeatRef = useRef<Record<number, string>>({})   // agent id → its home desk seat, to walk back after a meeting
  const personasInjectedRef = useRef(false)

  // Esc closes an open object panel or profile panel
  useEffect(() => {
    if (!openObj && !profileAgent) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpenObj(null); setProfileAgent(null) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openObj, profileAgent])

  // Seat each persona's character at its own desk (obj:agent_<key> furniture).
  // Name shows on hover (folderName); clicking routes to that agent's profile.
  useEffect(() => {
    if (!layoutReady || personasInjectedRef.current) return
    personasInjectedRef.current = true
    const SPRITE: Record<string, number> = { taleb: 0, dalio: 1, buffett: 2, musk: 3, yunus: 4, karpathy: 5, grove: 7, fkj: 8 }
    const os = getOfficeState()
    const furniture = os.getLayout().furniture
    let i = 0
    for (const f of furniture) {
      if (!f.uid.startsWith('obj:agent_')) continue
      const key = f.uid.slice('obj:agent_'.length)
      const seatId = os.getSeatAtTile(f.col, f.row + 2) // chair sits one tile below the desk
      const id = 1000 + i
      const name = key.charAt(0).toUpperCase() + key.slice(1)
      os.addAgent(id, SPRITE[key] ?? (i % 6), 0, seatId || undefined, true, name)
      personaMapRef.current[id] = key
      if (seatId) deskSeatRef.current[id] = seatId
      i++
    }
    // Seat Brooks (the CEO bitmoji, sprite 6) in the recliner under the TV at (27,11),
    // facing the TV (the recliner's 'back' orientation) and sitting still (stationary).
    const ceoSeat = os.getSeatAtTile(27, 11)
    os.addAgent(2000, 6, 0, ceoSeat || undefined, true, 'Brooks (CEO)')
    if (ceoSeat) deskSeatRef.current[2000] = ceoSeat
    const ceo = os.characters.get(2000)
    if (ceo) ceo.stationary = true
    personaMapRef.current[2000] = 'brooks'   // click the CEO → his CEO page
  }, [layoutReady])

  // Poll the office highlight state: yellow = working a task, red = done / needs you.
  useEffect(() => {
    if (!layoutReady) return
    let alive = true
    const poll = async () => {
      try {
        const keyToId: Record<string, number> = {}
        for (const [id, k] of Object.entries(personaMapRef.current)) keyToId[k] = Number(id)
        const [att, ts] = await Promise.all([
          fetch('/api/attention').then((r) => r.json()).catch(() => ({})),
          fetch('/api/team_status').then((r) => r.json()).catch(() => ({})),
        ])
        const flags: Record<number, 'working' | 'needsyou'> = {}
        for (const w of (ts.working || [])) {
          const k = String(w.who || '').split(' ')[0].toLowerCase()
          if (keyToId[k] != null) flags[keyToId[k]] = 'working'
        }
        for (const k of Object.keys(att.flags || {})) {
          if ((att.flags[k] || []).length && keyToId[k] != null) flags[keyToId[k]] = 'needsyou'  // red wins
        }
        if (alive) setAgentFlags(flags)
      } catch { /* ignore */ }
    }
    poll(); const iv = setInterval(poll, 8000)
    return () => { alive = false; clearInterval(iv) }
  }, [layoutReady])

  const handleToggleDebugMode = useCallback(() => setIsDebugMode((prev) => !prev), [])

  const handleSelectAgent = useCallback((id: number) => {
    vscode.postMessage({ type: 'focusAgent', id })
  }, [])

  const containerRef = useRef<HTMLDivElement>(null)

  const [editorTickForKeyboard, setEditorTickForKeyboard] = useState(0)
  useEditorKeyboard(
    editor.isEditMode,
    editorState,
    editor.handleDeleteSelected,
    editor.handleRotateSelected,
    editor.handleToggleState,
    editor.handleUndo,
    editor.handleRedo,
    useCallback(() => setEditorTickForKeyboard((n) => n + 1), []),
    editor.handleToggleEditMode,
  )

  const handleCloseAgent = useCallback((id: number) => {
    vscode.postMessage({ type: 'closeAgent', id })
  }, [])

  const handleClick = useCallback((agentId: number) => {
    // Persona character → open the character profile side panel
    const personaKey = personaMapRef.current[agentId]
    if (personaKey) { setProfileAgent(personaKey); return }
    // If clicked agent is a sub-agent, focus the parent's terminal instead
    const os = getOfficeState()
    const meta = os.subagentMeta.get(agentId)
    const focusId = meta ? meta.parentAgentId : agentId
    vscode.postMessage({ type: 'focusAgent', id: focusId })
  }, [])

  // Object clicks: the TV opens YouTube in a new tab (YouTube blocks iframe embedding);
  // everything else opens its in-office panel.
  // Leave: CEO walks back to his couch; the agents STAY seated and keep meeting in the background.
  const leaveMeeting = useCallback(() => {
    setMeetingMinimized(true)
    const os = getOfficeState()
    const ceo = os.characters.get(2000)
    const couch = deskSeatRef.current[2000]
    if (ceo) ceo.stationary = false
    if (couch) { const s = os.seats.get(couch); if (s) s.assigned = false; os.reassignSeat(2000, couch) }
    const pin = (n: number) => {
      const c = os.characters.get(2000); if (!c) return
      const s = c.seatId ? os.seats.get(c.seatId) : null
      const arr = c.path.length === 0 && s && c.tileCol === s.seatCol && c.tileRow === s.seatRow
      if (arr || n <= 0) { c.stationary = true; return }
      setTimeout(() => pin(n - 1), 400)
    }
    setTimeout(() => pin(20), 600)
  }, [])

  // Rejoin: CEO walks back to the head of the table; the first-person meeting view re-opens.
  const rejoinMeeting = useCallback(() => {
    setMeetingMinimized(false)
    const os = getOfficeState()
    const ceo = os.characters.get(2000)
    const head = Array.from(os.seats.entries()).find(([, s]) => s.seatCol === 30 && s.seatRow === 15)
    if (ceo) ceo.stationary = false
    if (head) { const s = os.seats.get(head[0]); if (s) s.assigned = false; os.reassignSeat(2000, head[0]) }
  }, [])

  const handleObjectClick = useCallback((objId: string) => {
    if (objId === 'obj:tv') { window.open('https://www.youtube.com', '_blank', 'noopener,noreferrer'); return }
    if (objId === 'obj:mountjoy') { window.open('https://open.spotify.com/search/Mt.%20Joy', '_blank', 'noopener,noreferrer'); return }
    if (objId === 'obj:bears') { window.open('https://www.youtube.com/watch?v=2tZg3TvCv2A', '_blank', 'noopener,noreferrer'); return }
    if (objId === 'obj:cal') { window.open('https://registrar.utk.edu/calendar/academic-calendars/', '_blank', 'noopener,noreferrer'); return }
    // Red button: rejoin an in-progress meeting if there is one, else open the attendee picker.
    if (objId === 'obj:callmeeting') { if (meetingRoomKeys) rejoinMeeting(); else setMeetingOpen(true); return }
    setOpenObj(objId)
  }, [meetingRoomKeys, rejoinMeeting])

  // Drag an agent onto an object → they WALK to a tile beside it, then it actually does something:
  // opens that station's panel (markets, kanban, trackers, another agent's desk, etc.).
  const handleAgentDrop = useCallback((agentId: number, objId: string | null, col: number, row: number) => {
    const os = getOfficeState()
    const ch = os.characters.get(agentId)
    if (ch) ch.stationary = false
    // Try to walk to a walkable tile adjacent to the drop point (in front of the station), else the tile itself.
    const cands: [number, number][] = [[col, row + 1], [col, row + 2], [col - 1, row], [col + 1, row], [col, row - 1], [col, row]]
    let walked = false
    for (const [c, r] of cands) { if (os.walkToTile(agentId, c, r)) { walked = true; break } }
    if (!walked) os.walkToTile(agentId, col, row)
    // Once they're heading over, open the station so it's genuinely useful (not just a stroll).
    if (objId) setTimeout(() => handleObjectClick(objId), 250)
  }, [handleObjectClick])

  // Start Meeting: send the checked agents to the war-room boardroom chairs.
  const startMeeting = useCallback((keys: string[]) => {
    const os = getOfficeState()
    const idByKey: Record<string, number> = {}
    for (const [id, k] of Object.entries(personaMapRef.current)) idByKey[k] = Number(id)
    // CEO leaves his couch and walks to the HEAD of the table (30,15).
    const ceo = os.characters.get(2000)
    const head = Array.from(os.seats.entries()).find(([, s]) => s.seatCol === 30 && s.seatRow === 15)
    if (ceo) ceo.stationary = false
    if (head) os.reassignSeat(2000, head[0])
    // 7 agent seats: left col 28 + right col 32 (rows 16-18) + foot (30,19).
    const warSeatIds = Array.from(os.seats.entries())
      .filter(([, s]) => ((s.seatRow >= 16 && s.seatRow <= 18) && (s.seatCol === 28 || s.seatCol === 32)) || (s.seatCol === 30 && s.seatRow === 19))
      .sort((a, b) => a[1].seatCol - b[1].seatCol || a[1].seatRow - b[1].seatRow)
      .map(([uid]) => uid)
    warSeatIds.forEach((uid) => { const s = os.seats.get(uid); if (s) s.assigned = false })
    keys.forEach((k, i) => { const id = idByKey[k]; if (id != null && warSeatIds[i]) os.reassignSeat(id, warSeatIds[i]) })
    setMeetingOpen(false)
    // After everyone walks over and sits (~2.5s), zoom into the first-person meeting view.
    setTimeout(() => setMeetingRoomKeys(keys), 2500)
  }, [])

  // End Meeting: close the first-person view and send everyone back to their own desk.
  const endMeeting = useCallback(() => {
    setMeetingRoomKeys(null)
    setMeetingMinimized(false)
    const os = getOfficeState()
    // Free the war-room chairs so the home-desk reassignment isn't blocked.
    Array.from(os.seats.values()).forEach((s) => {
      const inWarRoom = ((s.seatRow >= 15 && s.seatRow <= 19) && (s.seatCol >= 28 && s.seatCol <= 32))
      if (inWarRoom) s.assigned = false
    })
    // Walk each agent (and the CEO) back to its captured home seat — stationary OFF so they actually walk.
    Object.entries(deskSeatRef.current).forEach(([idStr, seatId]) => {
      const id = Number(idStr)
      const ch = os.characters.get(id)
      if (ch) ch.stationary = false
      os.reassignSeat(id, seatId)
    })
    // Re-pin the CEO ONLY once he's actually arrived at the couch (poll), so he never teleports mid-walk.
    const pinCeoWhenHome = (tries: number) => {
      const ceo = os.characters.get(2000)
      if (!ceo) return
      const seat = ceo.seatId ? os.seats.get(ceo.seatId) : null
      const arrived = ceo.path.length === 0 && seat && ceo.tileCol === seat.seatCol && ceo.tileRow === seat.seatRow
      if (arrived || tries <= 0) { ceo.stationary = true; return }
      setTimeout(() => pinCeoWhenHome(tries - 1), 400)
    }
    setTimeout(() => pinCeoWhenHome(30), 600)
  }, [])

  const officeState = getOfficeState()

  // Force dependency on editorTickForKeyboard to propagate keyboard-triggered re-renders
  void editorTickForKeyboard

  // Show "Press R to rotate" hint when a rotatable item is selected or being placed
  const showRotateHint = editor.isEditMode && (() => {
    if (editorState.selectedFurnitureUid) {
      const item = officeState.getLayout().furniture.find((f) => f.uid === editorState.selectedFurnitureUid)
      if (item && isRotatable(item.type)) return true
    }
    if (editorState.activeTool === EditTool.FURNITURE_PLACE && isRotatable(editorState.selectedFurnitureType)) {
      return true
    }
    return false
  })()

  if (!layoutReady) {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--vscode-foreground)' }}>
        Loading...
      </div>
    )
  }

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      <style>{`
        @keyframes pixel-agents-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        .pixel-agents-pulse { animation: pixel-agents-pulse ${PULSE_ANIMATION_DURATION_SEC}s ease-in-out infinite; }
      `}</style>

      <OfficeCanvas
        officeState={officeState}
        onClick={handleClick}
        onObjectClick={handleObjectClick}
        onAgentDrop={handleAgentDrop}
        isEditMode={editor.isEditMode}
        editorState={editorState}
        onEditorTileAction={editor.handleEditorTileAction}
        onEditorEraseAction={editor.handleEditorEraseAction}
        onEditorSelectionChange={editor.handleEditorSelectionChange}
        onDeleteSelected={editor.handleDeleteSelected}
        onRotateSelected={editor.handleRotateSelected}
        onDragMove={editor.handleDragMove}
        editorTick={editor.editorTick}
        zoom={editor.zoom}
        onZoomChange={editor.handleZoomChange}
        panRef={editor.panRef}
      />

      <AgentStatusOverlay officeState={officeState} containerRef={containerRef} zoom={editor.zoom} panRef={editor.panRef} agentFlags={agentFlags} />

      <ZoomControls zoom={editor.zoom} onZoomChange={editor.handleZoomChange} />

      {/* Vignette overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'var(--pixel-vignette)',
          pointerEvents: 'none',
          zIndex: 40,
        }}
      />

      <BottomToolbar
        isEditMode={editor.isEditMode}
        onOpenClaude={editor.handleOpenClaude}
        onToggleEditMode={editor.handleToggleEditMode}
        isDebugMode={isDebugMode}
        onToggleDebugMode={handleToggleDebugMode}
        workspaceFolders={workspaceFolders}
      />

      {editor.isEditMode && editor.isDirty && (
        <EditActionBar editor={editor} editorState={editorState} />
      )}

      {showRotateHint && (
        <div
          style={{
            position: 'absolute',
            top: 8,
            left: '50%',
            transform: editor.isDirty ? 'translateX(calc(-50% + 100px))' : 'translateX(-50%)',
            zIndex: 49,
            background: 'var(--pixel-hint-bg)',
            color: '#fff',
            fontSize: '20px',
            padding: '3px 8px',
            borderRadius: 0,
            border: '2px solid var(--pixel-accent)',
            boxShadow: 'var(--pixel-shadow)',
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          Press <b>R</b> to rotate
        </div>
      )}

      {editor.isEditMode && (() => {
        // Compute selected furniture color from current layout
        const selUid = editorState.selectedFurnitureUid
        const selColor = selUid
          ? officeState.getLayout().furniture.find((f) => f.uid === selUid)?.color ?? null
          : null
        return (
          <EditorToolbar
            activeTool={editorState.activeTool}
            selectedTileType={editorState.selectedTileType}
            selectedFurnitureType={editorState.selectedFurnitureType}
            selectedFurnitureUid={selUid}
            selectedFurnitureColor={selColor}
            floorColor={editorState.floorColor}
            wallColor={editorState.wallColor}
            onToolChange={editor.handleToolChange}
            onTileTypeChange={editor.handleTileTypeChange}
            onFloorColorChange={editor.handleFloorColorChange}
            onWallColorChange={editor.handleWallColorChange}
            onSelectedFurnitureColorChange={editor.handleSelectedFurnitureColorChange}
            onFurnitureTypeChange={editor.handleFurnitureTypeChange}
            loadedAssets={loadedAssets}
          />
        )
      })()}

      {!openObj && (
        <ToolOverlay
          officeState={officeState}
          agents={agents}
          agentTools={agentTools}
          subagentCharacters={subagentCharacters}
          containerRef={containerRef}
          zoom={editor.zoom}
          panRef={editor.panRef}
          onCloseAgent={handleCloseAgent}
        />
      )}

      {profileAgent && !openObj && <AgentProfilePanel agentKey={profileAgent} onClose={() => setProfileAgent(null)} />}
      {openObj && <ObjectPanel objId={openObj} onClose={() => setOpenObj(null)} />}
      {meetingOpen && <MeetingModal onClose={() => setMeetingOpen(false)} onStart={startMeeting} />}
      {meetingRoomKeys && <MeetingRoom attendees={meetingRoomKeys} onClose={endMeeting} minimized={meetingMinimized} onLeave={leaveMeeting} onRejoin={rejoinMeeting} />}

      {isDebugMode && (
        <DebugView
          agents={agents}
          selectedAgent={selectedAgent}
          agentTools={agentTools}
          agentStatuses={agentStatuses}
          subagentTools={subagentTools}
          onSelectAgent={handleSelectAgent}
        />
      )}
    </div>
  )
}

export default App
