import { useState, useEffect, useRef } from 'react';

export default function CreateTicketModal({ onClose, onCreate, folders, defaultFolderId }) {
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('in_progress');
  const [folderId, setFolderId] = useState(defaultFolderId || '');
  const titleRef = useRef(null);

  useEffect(() => {
    titleRef.current?.focus();
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const submit = () => {
    if (!title.trim()) return;
    onCreate({ title: title.trim(), status, folderId: folderId || null });
  };

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position:'fixed', inset:0, zIndex:1000,
        background:'rgba(0,0,0,0.6)',
        backdropFilter:'blur(4px)',
        display:'flex', alignItems:'center', justifyContent:'center',
      }}
    >
      <div
        className="fade-in"
        style={{
          background:'var(--bg-2)',
          border:'1px solid var(--border-bright)',
          borderRadius:'var(--radius)',
          padding:'28px',
          width:460,
          maxWidth:'90vw',
          boxShadow:'0 20px 60px rgba(0,0,0,0.5)',
        }}
      >
        <h3 style={{ fontSize:18, fontWeight:800, color:'var(--text-1)', marginBottom:20 }}>New Ticket</h3>

        <div style={{ marginBottom:14 }}>
          <label style={{ fontSize:11, fontFamily:'var(--font-mono)', color:'var(--text-3)', display:'block', marginBottom:6, textTransform:'uppercase', letterSpacing:'0.08em' }}>
            Title *
          </label>
          <input
            ref={titleRef}
            value={title}
            onChange={e => setTitle(e.target.value)}
            onKeyDown={e => { if (e.key==='Enter') submit(); }}
            placeholder="e.g. Fix deployment pipeline for client X"
            style={{
              width:'100%', padding:'10px 12px',
              background:'var(--bg-3)', border:'1px solid var(--border)',
              borderRadius:'var(--radius-sm)', fontSize:14, color:'var(--text-1)',
              transition:'border-color 0.15s',
            }}
            onFocus={e => e.target.style.borderColor='var(--accent)'}
            onBlur={e => e.target.style.borderColor='var(--border)'}
          />
        </div>


        {folders && folders.length > 0 && (
          <div style={{ marginBottom:14 }}>
            <label style={{ fontSize:11, fontFamily:'var(--font-mono)', color:'var(--text-3)', display:'block', marginBottom:6, textTransform:'uppercase', letterSpacing:'0.08em' }}>
              Folder
            </label>
            <select
              value={folderId}
              onChange={e => setFolderId(e.target.value)}
              style={{
                width:'100%', padding:'10px 12px',
                background:'var(--bg-3)', border:'1px solid var(--border)',
                borderRadius:'var(--radius-sm)', fontSize:13, color:'var(--text-1)',
              }}
            >
              <option value="">No folder</option>
              {folders.map(f => <option key={f.id} value={f.id}>📁 {f.name}</option>)}
            </select>
          </div>
        )}

        <div style={{ marginBottom:24 }}>
          <label style={{ fontSize:11, fontFamily:'var(--font-mono)', color:'var(--text-3)', display:'block', marginBottom:6, textTransform:'uppercase', letterSpacing:'0.08em' }}>
            Initial Status
          </label>
          <div style={{ display:'flex', gap:8 }}>
            {[
              { key:'backlog', label:'Backlog', color:'var(--text-3)' },
              { key:'in_progress', label:'In Progress', color:'var(--accent)' },
            ].map(s => (
              <button
                key={s.key}
                onClick={() => setStatus(s.key)}
                style={{
                  flex:1, padding:'8px',
                  background: status===s.key ? s.color+'22' : 'var(--bg-3)',
                  border:`1px solid ${status===s.key ? s.color : 'var(--border)'}`,
                  borderRadius:'var(--radius-sm)',
                  color: status===s.key ? s.color : 'var(--text-3)',
                  fontSize:12, fontWeight:700,
                  transition:'all 0.15s',
                }}
              >{s.label}</button>
            ))}
          </div>
        </div>

        <div style={{ display:'flex', gap:10 }}>
          <button
            onClick={onClose}
            style={{
              flex:1, padding:'10px',
              background:'var(--bg-3)', border:'1px solid var(--border)',
              borderRadius:'var(--radius-sm)', color:'var(--text-2)',
              fontSize:13, fontWeight:600,
            }}
          >Cancel</button>
          <button
            onClick={submit}
            disabled={!title.trim()}
            style={{
              flex:2, padding:'10px',
              background: title.trim() ? 'linear-gradient(135deg, var(--accent), #6a5af9)' : 'var(--bg-4)',
              border:'none', borderRadius:'var(--radius-sm)',
              color: title.trim() ? '#fff' : 'var(--text-3)',
              fontSize:13, fontWeight:700,
              cursor: title.trim() ? 'pointer' : 'not-allowed',
              transition:'opacity 0.15s',
            }}
            onMouseEnter={e => { if (title.trim()) e.currentTarget.style.opacity='0.85'; }}
            onMouseLeave={e => e.currentTarget.style.opacity='1'}
          >Create Ticket</button>
        </div>
      </div>
    </div>
  );
}
