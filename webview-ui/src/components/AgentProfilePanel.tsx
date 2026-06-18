import { useState, useEffect } from 'react'

interface AgentProfile {
  key: string
  name: string
  role: string
  accent: string
  sprite: number
  strength: string
  believability: string
  voice: string
  useFor: string[]
  recentActivity: { ts: string; topic: string }[]
}

export function AgentProfilePanel({ agentKey, onClose }: { agentKey: string; onClose: () => void }) {
  const [profile, setProfile] = useState<AgentProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/agent_profile?key=${encodeURIComponent(agentKey)}`)
      .then((r) => r.json())
      .then((data) => { setProfile(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [agentKey])

  const accent = profile?.accent ?? '#94a3b8'
  const sprite = profile?.sprite ?? 0

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        width: 272,
        zIndex: 55,
        display: 'flex',
        flexDirection: 'column',
        background: '#14151c',
        borderLeft: `2px solid ${accent}`,
        boxShadow: '-8px 0 32px rgba(0,0,0,0.55)',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 12px',
          background: '#1a1b26',
          borderBottom: `2px solid ${accent}`,
          flexShrink: 0,
        }}
      >
        <span style={{ color: accent, fontWeight: 700, fontSize: 13, letterSpacing: 1, textTransform: 'uppercase' }}>
          Profile
        </span>
        <button
          onClick={onClose}
          style={{
            background: 'transparent',
            color: '#888',
            border: '1px solid #333',
            borderRadius: 4,
            cursor: 'pointer',
            fontSize: 14,
            lineHeight: 1,
            padding: '2px 8px',
          }}
          title="Close (Esc)"
        >
          ✕
        </button>
      </div>

      {/* Scrollable body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
        {loading && (
          <div style={{ color: '#666', fontSize: 13, textAlign: 'center', paddingTop: 32 }}>Loading…</div>
        )}
        {!loading && profile && (
          <>
            {/* Portrait + name */}
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 12 }}>
              <img
                src={`/assets/characters/face_${sprite}.png`}
                alt={profile.name}
                style={{
                  width: 56,
                  height: 56,
                  objectFit: 'cover',
                  borderRadius: 6,
                  border: `2px solid ${accent}`,
                  imageRendering: 'pixelated',
                  flexShrink: 0,
                  background: '#0d0e14',
                }}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ color: '#fff', fontWeight: 700, fontSize: 15, lineHeight: 1.2 }}>{profile.name}</div>
                <div style={{ color: accent, fontSize: 12, marginTop: 3, lineHeight: 1.3, wordBreak: 'break-word' }}>
                  {profile.role}
                </div>
              </div>
            </div>

            {/* Persona quote */}
            {profile.voice && (
              <div
                style={{
                  borderLeft: `3px solid ${accent}`,
                  paddingLeft: 8,
                  marginBottom: 12,
                  color: '#aaa',
                  fontSize: 12,
                  fontStyle: 'italic',
                  lineHeight: 1.45,
                }}
              >
                {profile.voice.length > 100 ? profile.voice.slice(0, 100) + '…' : profile.voice}
              </div>
            )}

            <hr style={{ border: 'none', borderTop: '1px solid #222', margin: '0 0 10px' }} />

            {/* Strengths */}
            {profile.strength && (
              <Section label="STRENGTHS" accent={accent}>
                <p style={{ color: '#c8cad8', fontSize: 12, lineHeight: 1.5, margin: 0 }}>{profile.strength}</p>
              </Section>
            )}

            {/* Believability */}
            {profile.believability && (
              <Section label="DOMAIN" accent={accent}>
                <p style={{ color: '#c8cad8', fontSize: 12, lineHeight: 1.5, margin: 0 }}>{profile.believability}</p>
              </Section>
            )}

            {/* When to consult */}
            {profile.useFor && profile.useFor.length > 0 && (
              <Section label="WHEN TO CONSULT" accent={accent}>
                <ul style={{ margin: 0, paddingLeft: 16 }}>
                  {profile.useFor.map((u, i) => (
                    <li key={i} style={{ color: '#c8cad8', fontSize: 12, lineHeight: 1.5, marginBottom: 2 }}>
                      {u}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {/* Recent activity */}
            {profile.recentActivity && profile.recentActivity.length > 0 && (
              <Section label="RECENT ACTIVITY" accent={accent}>
                {profile.recentActivity.map((a, i) => (
                  <div
                    key={i}
                    style={{
                      marginBottom: 6,
                      paddingBottom: 6,
                      borderBottom: i < profile.recentActivity.length - 1 ? '1px solid #1e1f2b' : 'none',
                    }}
                  >
                    {a.ts && (
                      <div style={{ color: '#555', fontSize: 10, marginBottom: 1 }}>{a.ts}</div>
                    )}
                    <div style={{ color: '#a0a2b0', fontSize: 12, lineHeight: 1.4 }}>{a.topic}</div>
                  </div>
                ))}
              </Section>
            )}
            {profile.recentActivity.length === 0 && (
              <Section label="RECENT ACTIVITY" accent={accent}>
                <div style={{ color: '#555', fontSize: 12 }}>No logged activity yet.</div>
              </Section>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function Section({ label, accent, children }: { label: string; accent: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div
        style={{
          color: accent,
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: 1,
          textTransform: 'uppercase',
          marginBottom: 4,
        }}
      >
        {label}
      </div>
      {children}
    </div>
  )
}
