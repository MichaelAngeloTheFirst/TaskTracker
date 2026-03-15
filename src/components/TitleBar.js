const isElectron = typeof window !== 'undefined' && window.electronAPI;
const isMac = isElectron && window.electronAPI.platform === 'darwin';

export default function TitleBar({ api }) {
  return (
    <div style={{
      height: 46,
      background: 'var(--bg-1)',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingLeft: isMac ? 80 : 20,
      paddingRight: 0,
      WebkitAppRegion: 'drag',
      flexShrink: 0,
      zIndex: 100,
      position: 'relative',
    }}>
      {/* Logo + title */}
      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
        <div style={{
          width: 26, height: 26,
          background: 'linear-gradient(135deg, var(--accent), var(--purple))',
          borderRadius: 6,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 13,
        }}>📦</div>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: 14,
          color: 'var(--text-1)',
          letterSpacing: '0.02em',
        }}>Task Tracker</span>
      </div>

      {/* Right side: open in browser + window controls */}
      <div style={{ display:'flex', alignItems:'center', WebkitAppRegion:'no-drag' }}>
        {isElectron ? (
          <button
            onClick={() => api.openExternal('http://localhost:3000')}
            title="Open in browser"
            style={{
              fontSize:11, fontFamily:'var(--font-mono)',
              color:'var(--accent)', background:'var(--accent-dim)',
              border:'1px solid var(--accent)44',
              borderRadius:'var(--radius-sm)', padding:'4px 12px',
              marginRight:12,
              transition:'opacity 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.opacity='0.75'}
            onMouseLeave={e => e.currentTarget.style.opacity='1'}
          >⎋ Open in Browser</button>
        ) : (
          <div style={{
            fontSize:11, fontFamily:'var(--font-mono)',
            color:'var(--text-3)', background:'var(--bg-2)',
            border:'1px solid var(--border)',
            borderRadius:'var(--radius-sm)', padding:'4px 10px',
            marginRight:12,
          }}>Desktop app recommended</div>
        )}

        {/* Window controls — Windows/Linux only */}
        {!isMac && [
          { label:'–', action: api.windowMinimize, color: 'var(--yellow)' },
          { label:'□', action: api.windowMaximize, color: 'var(--green)' },
          { label:'✕', action: api.windowClose,    color: 'var(--red)' },
        ].map(({ label, action, color }) => (
          <button
            key={label}
            onClick={action}
            style={{
              width: 46, height: 46,
              background: 'transparent',
              color: 'var(--text-3)',
              fontSize: label === '□' ? 11 : 16,
              fontWeight: 700,
              transition: 'background 0.15s, color 0.15s',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = color + '22'; e.currentTarget.style.color = color; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-3)'; }}
          >{label}</button>
        ))}
      </div>
    </div>
  );
}
