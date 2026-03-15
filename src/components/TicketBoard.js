const STATUS_META = {
  backlog:     { label: 'Backlog',               color: 'var(--text-3)',   bg: 'var(--bg-3)' },
  in_progress: { label: 'In Progress',           color: 'var(--accent)',   bg: 'var(--accent-dim)' },
  internal_qa: { label: 'Tested on Internal QA', color: 'var(--yellow)',   bg: 'var(--yellow-dim)' },
  client_qa:   { label: 'Tested on Client QA',   color: 'var(--purple)',   bg: 'var(--purple-dim)' },
  deployed:    { label: 'Deployed',              color: 'var(--green)',    bg: 'var(--green-dim)' },
};

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day:'2-digit', month:'short' });
}

function TicketCard({ ticket, selected, onSelect, onStatusChange }) {
  const meta = STATUS_META[ticket.status] || STATUS_META.backlog;
  const statusKeys = Object.keys(STATUS_META);
  const nextStatus = statusKeys[(statusKeys.indexOf(ticket.status) + 1) % statusKeys.length];

  return (
    <div
      onClick={() => onSelect(ticket.id)}
      className="fade-in"
      style={{
        background: selected ? 'var(--bg-3)' : 'var(--bg-2)',
        border: `1px solid ${selected ? 'var(--accent)' : 'var(--border)'}`,
        borderRadius: 'var(--radius)',
        padding: '13px 14px',
        cursor: 'pointer',
        transition: 'border-color 0.15s, background 0.15s',
        marginBottom: 8,
        boxShadow: selected ? '0 0 0 1px var(--accent-glow)' : 'none',
      }}
      onMouseEnter={e => { if (!selected) { e.currentTarget.style.borderColor = 'var(--border-bright)'; e.currentTarget.style.background = 'var(--bg-3)'; } }}
      onMouseLeave={e => { if (!selected) { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-2)'; } }}
    >
      {/* Top row */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:8, marginBottom:6 }}>
        <div style={{ fontWeight:700, fontSize:13.5, color:'var(--text-1)', lineHeight:1.3, flex:1 }}>
          {ticket.title}
        </div>
        <div
          onClick={e => { e.stopPropagation(); onStatusChange(ticket.id, nextStatus); }}
          title={`Advance to ${STATUS_META[nextStatus].label}`}
          style={{
            fontSize: 10, fontFamily:'var(--font-mono)',
            color: meta.color, background: meta.bg,
            padding: '3px 8px', borderRadius: 99,
            whiteSpace: 'nowrap', flexShrink: 0,
            cursor: 'pointer', fontWeight:700,
            border: `1px solid ${meta.color}33`,
            transition: 'opacity 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.opacity='0.7'}
          onMouseLeave={e => e.currentTarget.style.opacity='1'}
        >{meta.label}</div>
      </div>

      {/* URLs */}
      {ticket.urls?.length > 0 && (
        <div style={{
          fontSize: 11, fontFamily:'var(--font-mono)',
          color:'var(--accent)', marginBottom:6, opacity:0.8,
        }}>
          🔗 {ticket.urls.length} link{ticket.urls.length !== 1 ? 's' : ''}
        </div>
      )}

      {/* Bottom row */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:4 }}>
        <div style={{ fontSize:11, color:'var(--text-3)', fontFamily:'var(--font-mono)' }}>
          {formatDate(ticket.updatedAt)}
        </div>
        {ticket.packages?.length > 0 && (
          <div style={{
            fontSize:10, color:'var(--purple)', background:'var(--purple-dim)',
            padding:'2px 7px', borderRadius:99, fontFamily:'var(--font-mono)',
          }}>
            📦 {ticket.packages.length} pkg{ticket.packages.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TicketBoard({ tickets, selectedId, onSelect, onStatusChange }) {
  return (
    <div style={{
      width: 320,
      background: 'var(--bg-1)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      overflow: 'hidden',
    }}>
      <div style={{
        padding: '14px 16px 10px',
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
      }}>
        <div style={{ fontSize:11, fontFamily:'var(--font-mono)', color:'var(--text-3)', textTransform:'uppercase', letterSpacing:'0.08em' }}>
          Tickets — {tickets.length}
        </div>
      </div>

      <div style={{ flex:1, overflowY:'auto', padding:'12px 12px 12px' }}>
        {tickets.length === 0 ? (
          <div style={{ textAlign:'center', padding:'40px 0', color:'var(--text-3)', fontFamily:'var(--font-mono)', fontSize:12 }}>
            no tickets found
          </div>
        ) : tickets.map(ticket => (
          <TicketCard
            key={ticket.id}
            ticket={ticket}
            selected={selectedId === ticket.id}
            onSelect={onSelect}
            onStatusChange={onStatusChange}
          />
        ))}
      </div>
    </div>
  );
}
