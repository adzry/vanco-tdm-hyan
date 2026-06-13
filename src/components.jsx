import React from 'react'

export function Field({ label, children, half }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginBottom: 8, flex: half ? '1' : undefined }}>
      <label style={{ fontSize: 10, color: 'var(--text-secondary)', fontFamily: 'Inter, sans-serif' }}>{label}</label>
      {children}
    </div>
  )
}

export function Row({ children }) {
  return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>{children}</div>
}

export function SectionLabel({ children }) {
  return (
    <div style={{
      fontSize: 10, fontWeight: 700, color: 'var(--text-muted)',
      letterSpacing: '0.1em', textTransform: 'uppercase',
      margin: '16px 0 8px', paddingBottom: 4,
      borderBottom: '1px solid var(--border)',
      fontFamily: 'Inter, sans-serif',
    }}>
      {children}
    </div>
  )
}

export function ResultCard({ color = 'default', children }) {
  const map = {
    gold:   { bg: 'var(--gold-dim)',    border: 'rgba(196,160,40,0.3)'  },
    green:  { bg: 'var(--green-bg)',    border: 'var(--green-border)'   },
    red:    { bg: 'var(--red-bg)',      border: 'var(--red-border)'     },
    orange: { bg: 'var(--orange-bg)',   border: 'var(--orange-border)'  },
    blue:   { bg: 'var(--blue-bg)',     border: 'var(--blue-border)'    },
    yellow: { bg: 'var(--yellow-bg)',   border: 'var(--yellow-border)'  },
    default:{ bg: 'rgba(30,41,59,0.5)', border: 'var(--border)'        },
  }
  const s = map[color] || map.default
  return (
    <div style={{
      background: s.bg, border: `1px solid ${s.border}`,
      borderRadius: 10, padding: '12px 14px', marginBottom: 10,
    }}>
      {children}
    </div>
  )
}

export function CalcRow({ label, value, unit }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
      padding: '3px 0', borderBottom: '1px solid var(--border)',
    }}>
      <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'Inter' }}>{label}</span>
      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 600 }}>
        {value}
        {unit && <span style={{ color: 'var(--text-muted)', fontSize: 10, marginLeft: 3 }}>{unit}</span>}
      </span>
    </div>
  )
}

export function BigValue({ value, unit, color = 'gold' }) {
  const colors = {
    gold: 'var(--gold)', green: 'var(--green)',
    red: 'var(--red)', blue: 'var(--blue)', orange: 'var(--orange)',
  }
  return (
    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 22, fontWeight: 700, color: colors[color] || colors.gold }}>
      {value}
      {unit && <span style={{ fontSize: 14, color: 'var(--text-muted)', marginLeft: 4 }}>{unit}</span>}
    </div>
  )
}

export function BigLabel({ children }) {
  return (
    <div style={{
      fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.08em',
      textTransform: 'uppercase', marginBottom: 2, fontFamily: 'Inter',
    }}>
      {children}
    </div>
  )
}

export function Flag({ type = 'info', children }) {
  const map = {
    ok:     { bg: 'var(--green-bg)',   border: 'var(--green-border)',  color: '#86efac' },
    warn:   { bg: 'var(--yellow-bg)',  border: 'var(--yellow-border)', color: 'var(--yellow)' },
    error:  { bg: 'var(--red-bg)',     border: 'var(--red-border)',    color: '#fca5a5' },
    info:   { bg: 'var(--blue-bg)',    border: 'var(--blue-border)',   color: '#93c5fd' },
  }
  const s = map[type] || map.info
  return (
    <div style={{
      background: s.bg, border: `1px solid ${s.border}`,
      borderRadius: 6, padding: '7px 10px',
      fontSize: 10, color: s.color, lineHeight: 1.5,
      marginBottom: 6, fontFamily: 'Inter',
    }}>
      {children}
    </div>
  )
}

export function CardTitle({ children, color = 'var(--text-secondary)' }) {
  return (
    <div style={{
      fontSize: 10, fontWeight: 700, color,
      letterSpacing: '0.08em', textTransform: 'uppercase',
      marginBottom: 8, fontFamily: 'Inter',
    }}>
      {children}
    </div>
  )
}

export function Divider() {
  return <div style={{ height: 1, background: 'var(--border)', margin: '10px 0' }} />
}

export function EmptyState({ icon = '⚕', message }) {
  return (
    <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
      <div style={{ fontSize: 32, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 12, fontFamily: 'Inter' }}>{message}</div>
    </div>
  )
}

export function SimTable({ sims }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11, marginTop: 8 }}>
      <thead>
        <tr>
          {['Dos','Interval','Pred Cmax','Pred Cmin','Pred AUC₂₄','Status'].map(h => (
            <th key={h} style={{
              padding: '5px 7px', textAlign: 'center',
              fontSize: 10, fontWeight: 600, color: 'var(--text-muted)',
              borderBottom: '1px solid var(--border)',
              fontFamily: 'Inter',
            }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sims.map((s, i) => (
          <tr key={i} style={{ background: s.hit ? 'rgba(34,197,94,0.06)' : 'transparent' }}>
            <td style={tdStyle(s.hit)}>{s.dose}mg</td>
            <td style={tdStyle(s.hit)}>Q{s.tau}h</td>
            <td style={tdStyle(false)}>
              {s.c_peak}
              {s.c_peak > 25 && <span style={{ color: 'var(--orange)', marginLeft: 3 }}>⚠</span>}
            </td>
            <td style={tdStyle(s.hit)}>{s.c_trough}</td>
            <td style={tdStyle(s.hit)}>{s.auc24}</td>
            <td style={{ ...tdStyle(s.hit), color: s.hit ? 'var(--green)' : 'var(--text-muted)' }}>
              {s.hit ? '✅ In target' : '—'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function tdStyle(hit) {
  return {
    padding: '5px 7px', textAlign: 'center',
    borderBottom: '1px solid var(--border)',
    fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
    color: hit ? 'var(--green)' : 'var(--text-primary)',
  }
}
