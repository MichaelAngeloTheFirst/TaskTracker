import { useState, useEffect } from 'react';

const STATUS_META = {
  backlog:     { label:'Backlog',             color:'var(--text-3)',   bg:'var(--bg-3)' },
  in_progress: { label:'In Progress',         color:'var(--accent)',   bg:'var(--accent-dim)' },
  internal_qa: { label:'Tested on Internal QA', color:'var(--yellow)', bg:'var(--yellow-dim)' },
  client_qa:   { label:'Tested on Client QA',   color:'var(--purple)', bg:'var(--purple-dim)' },
  deployed:    { label:'Deployed',             color:'var(--green)',   bg:'var(--green-dim)' },
};

function formatBytes(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1024 / 1024).toFixed(1) + ' MB';
}

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

export default function TicketDetail({ ticket, folders, onUpdate, onDelete, onAddPackages, onRemovePackage, onOpenFile, onOpenFileLocation, onOpenUrl }) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [title, setTitle] = useState(ticket.title);
  const [notes, setNotes] = useState(ticket.notes || '');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [noteSaved, setNoteSaved] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [newUrlLabel, setNewUrlLabel] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [newItem, setNewItem] = useState('');
  const [showItemInput, setShowItemInput] = useState(false);

  useEffect(() => {
    setTitle(ticket.title);
    setNotes(ticket.notes || '');
    setEditingTitle(false);
    setConfirmDelete(false);
  }, [ticket.id]);

  const saveTitle = () => {
    if (title.trim()) onUpdate({ title: title.trim() });
    setEditingTitle(false);
  };

  const addUrl = () => {
    if (!newUrl.trim()) return;
    const url = newUrl.trim().startsWith('http') ? newUrl.trim() : 'https://' + newUrl.trim();
    const updated = [...(ticket.urls || []), { id: Date.now().toString(), url, label: newUrlLabel.trim() }];
    onUpdate({ urls: updated });
    setNewUrl('');
    setNewUrlLabel('');
    setShowUrlInput(false);
  };

  const removeUrl = (id) => {
    onUpdate({ urls: (ticket.urls || []).filter(u => u.id !== id) });
  };

  const addItem = () => {
    if (!newItem.trim()) return;
    const updated = [...(ticket.items || []), { id: Date.now().toString(), text: newItem.trim() }];
    onUpdate({ items: updated });
    setNewItem('');
    setShowItemInput(false);
  };

  const removeItem = (id) => {
    onUpdate({ items: (ticket.items || []).filter(i => i.id !== id) });
  };

  const saveNotes = () => {
    onUpdate({ notes });
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 1500);
  };

  const meta = STATUS_META[ticket.status] || STATUS_META.backlog;
  const statusKeys = Object.keys(STATUS_META);

  return (
    <div
      className="slide-in"
      style={{
        flex: 1, display:'flex', flexDirection:'column',
        background:'var(--bg-1)', overflowY:'auto',
        borderLeft:'1px solid var(--border)',
      }}
    >
      {/* Header */}
      <div style={{
        padding:'20px 24px 16px',
        borderBottom:'1px solid var(--border)',
        flexShrink:0,
        background:'var(--bg-1)',
      }}>
        {/* Title */}
        {editingTitle ? (
          <input
            autoFocus
            value={title}
            onChange={e => setTitle(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={e => { if (e.key==='Enter') saveTitle(); if (e.key==='Escape') { setTitle(ticket.title); setEditingTitle(false); }}}
            style={{
              fontSize:20, fontWeight:800, color:'var(--text-1)',
              width:'100%', marginBottom:12,
              background:'var(--bg-2)', border:'1px solid var(--accent)',
              borderRadius:'var(--radius-sm)', padding:'4px 8px',
            }}
          />
        ) : (
          <h2
            onClick={() => setEditingTitle(true)}
            title="Click to edit"
            style={{
              fontSize:20, fontWeight:800, color:'var(--text-1)',
              marginBottom:12, cursor:'text', lineHeight:1.3,
              padding:'4px 0',
            }}
          >{ticket.title}</h2>
        )}

        {/* Meta row */}
        <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
          {/* Status select */}
          <select
            value={ticket.status}
            onChange={e => onUpdate({ status: e.target.value })}
            style={{
              background: meta.bg, color: meta.color,
              border:`1px solid ${meta.color}44`,
              borderRadius: 99, padding:'4px 10px',
              fontSize:11, fontFamily:'var(--font-mono)', fontWeight:700,
              cursor:'pointer', outline:'none',
            }}
          >
            {statusKeys.map(k => <option key={k} value={k}>{STATUS_META[k].label}</option>)}
          </select>

          {/* Folder select */}
          {folders && folders.length > 0 && (
            <select
              value={ticket.folderId || ''}
              onChange={e => onUpdate({ folderId: e.target.value || null })}
              style={{
                background: 'var(--bg-2)', color: 'var(--text-2)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)', padding: '4px 10px',
                fontSize: 11, fontFamily: 'var(--font-mono)',
                cursor: 'pointer', outline: 'none',
              }}
            >
              <option value="">📁 No folder</option>
              {folders.map(f => <option key={f.id} value={f.id}>📁 {f.name}</option>)}
            </select>
          )}


          <div style={{ flex:1 }} />

          {/* Delete */}
          {!confirmDelete ? (
            <button
              onClick={() => setConfirmDelete(true)}
              style={{
                fontSize:11, color:'var(--text-3)', background:'transparent',
                padding:'4px 10px', borderRadius:'var(--radius-sm)',
                border:'1px solid var(--border)',
                transition:'color 0.15s, border-color 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.color='var(--red)'; e.currentTarget.style.borderColor='var(--red)'; }}
              onMouseLeave={e => { e.currentTarget.style.color='var(--text-3)'; e.currentTarget.style.borderColor='var(--border)'; }}
            >Delete</button>
          ) : (
            <div style={{ display:'flex', gap:6 }}>
              <button onClick={onDelete} style={{ fontSize:11, color:'var(--red)', background:'var(--red-dim)', border:'1px solid var(--red)33', borderRadius:'var(--radius-sm)', padding:'4px 10px', fontWeight:700 }}>Confirm</button>
              <button onClick={() => setConfirmDelete(false)} style={{ fontSize:11, color:'var(--text-2)', background:'var(--bg-2)', border:'1px solid var(--border)', borderRadius:'var(--radius-sm)', padding:'4px 10px' }}>Cancel</button>
            </div>
          )}
        </div>

        {/* Dates */}
        <div style={{ marginTop:10, display:'flex', gap:20 }}>
          <div style={{ fontSize:10, fontFamily:'var(--font-mono)', color:'var(--text-3)' }}>
            Created: {formatDate(ticket.createdAt)}
          </div>
          <div style={{ fontSize:10, fontFamily:'var(--font-mono)', color:'var(--text-3)' }}>
            Updated: {formatDate(ticket.updatedAt)}
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={{ flex:1, padding:'20px 24px' }}>

        {/* URLs section */}
        <div style={{ marginBottom:28 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
            <div style={{ fontSize:12, fontWeight:700, color:'var(--text-2)', textTransform:'uppercase', letterSpacing:'0.07em', fontFamily:'var(--font-mono)' }}>
              🔗 Links ({ticket.urls?.length || 0})
            </div>
            <button
              onClick={() => setShowUrlInput(v => !v)}
              style={{
                fontSize:12, fontWeight:700,
                color:'var(--accent)', background:'var(--accent-dim)',
                border:'1px solid var(--accent)44',
                borderRadius:'var(--radius-sm)', padding:'5px 12px',
                transition:'opacity 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.opacity='0.75'}
              onMouseLeave={e => e.currentTarget.style.opacity='1'}
            >+ Add Link</button>
          </div>

          {showUrlInput && (
            <div style={{ display:'flex', flexDirection:'column', gap:6, marginBottom:10 }}>
              <input
                autoFocus
                value={newUrl}
                onChange={e => setNewUrl(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') addUrl(); if (e.key === 'Escape') { setShowUrlInput(false); setNewUrl(''); setNewUrlLabel(''); } }}
                placeholder="https://..."
                style={{
                  fontSize:12, padding:'7px 10px',
                  background:'var(--bg-2)', border:'1px solid var(--accent)',
                  borderRadius:'var(--radius-sm)', color:'var(--text-1)',
                }}
              />
              <div style={{ display:'flex', gap:6 }}>
                <input
                  value={newUrlLabel}
                  onChange={e => setNewUrlLabel(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') addUrl(); if (e.key === 'Escape') { setShowUrlInput(false); setNewUrl(''); setNewUrlLabel(''); } }}
                  placeholder="Label (optional)"
                  style={{
                    flex:1, fontSize:12, padding:'7px 10px',
                    background:'var(--bg-2)', border:'1px solid var(--border)',
                    borderRadius:'var(--radius-sm)', color:'var(--text-1)',
                  }}
                />
                <button
                  onClick={addUrl}
                  style={{
                    fontSize:12, fontWeight:700, padding:'7px 14px',
                    color:'var(--accent)', background:'var(--accent-dim)',
                    border:'1px solid var(--accent)44', borderRadius:'var(--radius-sm)',
                  }}
                >Add</button>
              </div>
            </div>
          )}

          {(!ticket.urls || ticket.urls.length === 0) && !showUrlInput ? (
            <div style={{
              border:'1px dashed var(--border-bright)', borderRadius:'var(--radius)',
              padding:'24px', textAlign:'center', color:'var(--text-3)',
              fontSize:12, fontFamily:'var(--font-mono)',
            }}>
              no links yet — click "Add Link" to add one
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              {(ticket.urls || []).map(u => (
                <div
                  key={u.id}
                  style={{
                    display:'flex', alignItems:'center', gap:10,
                    background:'var(--bg-2)', border:'1px solid var(--border)',
                    borderRadius:'var(--radius-sm)', padding:'9px 12px',
                    transition:'border-color 0.15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor='var(--border-bright)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor='var(--border)'}
                >
                  <span style={{ fontSize:14 }}>🔗</span>
                  <div style={{ flex:1, minWidth:0 }}>
                    {u.label && <div style={{ fontSize:12, fontWeight:600, color:'var(--text-1)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{u.label}</div>}
                    <div style={{ fontSize:11, color:'var(--accent)', fontFamily:'var(--font-mono)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', opacity:0.8 }}>{u.url}</div>
                  </div>
                  <button
                    onClick={() => onOpenUrl(u.url)}
                    style={{
                      fontSize:10, color:'var(--accent)', background:'var(--accent-dim)',
                      border:'1px solid var(--accent)33',
                      borderRadius:'var(--radius-sm)', padding:'3px 8px',
                      fontFamily:'var(--font-mono)', flexShrink:0,
                    }}
                  >Open</button>
                  <button
                    onClick={() => removeUrl(u.id)}
                    style={{
                      fontSize:14, color:'var(--text-3)', background:'transparent',
                      border:'none', padding:'0 2px', lineHeight:1,
                      transition:'color 0.15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.color='var(--red)'}
                    onMouseLeave={e => e.currentTarget.style.color='var(--text-3)'}
                  >✕</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Packages section */}
        <div style={{ marginBottom:28 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
            <div style={{ fontSize:12, fontWeight:700, color:'var(--text-2)', textTransform:'uppercase', letterSpacing:'0.07em', fontFamily:'var(--font-mono)' }}>
              📦 Packages ({ticket.packages?.length || 0})
            </div>
            <button
              onClick={onAddPackages}
              style={{
                fontSize:12, fontWeight:700,
                color:'var(--accent)', background:'var(--accent-dim)',
                border:'1px solid var(--accent)44',
                borderRadius:'var(--radius-sm)', padding:'5px 12px',
                transition:'opacity 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.opacity='0.75'}
              onMouseLeave={e => e.currentTarget.style.opacity='1'}
            >+ Add Files</button>
          </div>

          {(!ticket.packages || ticket.packages.length === 0) ? (
            <div style={{
              border:'1px dashed var(--border-bright)',
              borderRadius:'var(--radius)',
              padding:'24px',
              textAlign:'center',
              color:'var(--text-3)',
              fontSize:12,
              fontFamily:'var(--font-mono)',
            }}>
              no packages linked yet — click "Add Files" to browse
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              {ticket.packages.map(pkg => (
                <div
                  key={pkg.path}
                  style={{
                    display:'flex', alignItems:'center', gap:10,
                    background:'var(--bg-2)', border:'1px solid var(--border)',
                    borderRadius:'var(--radius-sm)', padding:'9px 12px',
                    transition:'border-color 0.15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor='var(--border-bright)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor='var(--border)'}
                >
                  <span style={{ fontSize:16 }}>📄</span>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:13, fontWeight:600, color:'var(--text-1)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{pkg.name}</div>
                    <div style={{ fontSize:10, color:'var(--text-3)', fontFamily:'var(--font-mono)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{pkg.path}</div>
                  </div>
                  <div style={{ fontSize:10, fontFamily:'var(--font-mono)', color:'var(--text-3)', flexShrink:0 }}>
                    {formatBytes(pkg.size)}
                  </div>
                  <button
                    onClick={() => onOpenFile(pkg.path)}
                    title="Open file"
                    style={{
                      fontSize:10, color:'var(--green)', background:'var(--green-dim)',
                      border:'1px solid var(--green)33',
                      borderRadius:'var(--radius-sm)', padding:'3px 8px',
                      fontFamily:'var(--font-mono)', flexShrink:0,
                    }}
                  >Open</button>
                  <button
                    onClick={() => onOpenFileLocation(pkg.path)}
                    title="Show in Explorer"
                    style={{
                      fontSize:10, color:'var(--accent)', background:'var(--accent-dim)',
                      border:'1px solid var(--accent)33',
                      borderRadius:'var(--radius-sm)', padding:'3px 8px',
                      fontFamily:'var(--font-mono)', flexShrink:0,
                    }}
                  >Locate</button>
                  <button
                    onClick={() => onRemovePackage(pkg.path)}
                    title="Remove"
                    style={{
                      fontSize:14, color:'var(--text-3)', background:'transparent',
                      border:'none', padding:'0 2px', lineHeight:1,
                      transition:'color 0.15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.color='var(--red)'}
                    onMouseLeave={e => e.currentTarget.style.color='var(--text-3)'}
                  >✕</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Items section */}
        <div style={{ marginBottom:28 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
            <div style={{ fontSize:12, fontWeight:700, color:'var(--text-2)', textTransform:'uppercase', letterSpacing:'0.07em', fontFamily:'var(--font-mono)' }}>
              🗂️ Items ({ticket.items?.length || 0})
            </div>
            <button
              onClick={() => setShowItemInput(v => !v)}
              style={{
                fontSize:12, fontWeight:700,
                color:'var(--accent)', background:'var(--accent-dim)',
                border:'1px solid var(--accent)44',
                borderRadius:'var(--radius-sm)', padding:'5px 12px',
                transition:'opacity 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.opacity='0.75'}
              onMouseLeave={e => e.currentTarget.style.opacity='1'}
            >+ Add Item</button>
          </div>

          {showItemInput && (
            <div style={{ display:'flex', gap:6, marginBottom:10 }}>
              <input
                autoFocus
                value={newItem}
                onChange={e => setNewItem(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') addItem(); if (e.key === 'Escape') { setShowItemInput(false); setNewItem(''); } }}
                placeholder="Item text..."
                style={{
                  flex:1, fontSize:12, padding:'7px 10px',
                  background:'var(--bg-2)', border:'1px solid var(--accent)',
                  borderRadius:'var(--radius-sm)', color:'var(--text-1)',
                }}
              />
              <button
                onClick={addItem}
                style={{
                  fontSize:12, fontWeight:700, padding:'7px 14px',
                  color:'var(--accent)', background:'var(--accent-dim)',
                  border:'1px solid var(--accent)44', borderRadius:'var(--radius-sm)',
                }}
              >Add</button>
            </div>
          )}

          {(!ticket.items || ticket.items.length === 0) && !showItemInput ? (
            <div style={{
              border:'1px dashed var(--border-bright)', borderRadius:'var(--radius)',
              padding:'24px', textAlign:'center', color:'var(--text-3)',
              fontSize:12, fontFamily:'var(--font-mono)',
            }}>
              no items yet — click "Add Item" to add one
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              {(ticket.items || []).map(item => (
                <div
                  key={item.id}
                  style={{
                    display:'flex', alignItems:'center', gap:10,
                    background:'var(--bg-2)', border:'1px solid var(--border)',
                    borderRadius:'var(--radius-sm)', padding:'9px 12px',
                    transition:'border-color 0.15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor='var(--border-bright)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor='var(--border)'}
                >
                  <span style={{ fontSize:14 }}>▸</span>
                  <div style={{ flex:1, fontSize:13, color:'var(--text-1)' }}>{item.text}</div>
                  <button
                    onClick={() => removeItem(item.id)}
                    style={{
                      fontSize:14, color:'var(--text-3)', background:'transparent',
                      border:'none', padding:'0 2px', lineHeight:1,
                      transition:'color 0.15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.color='var(--red)'}
                    onMouseLeave={e => e.currentTarget.style.color='var(--text-3)'}
                  >✕</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notes section */}
        <div>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
            <div style={{ fontSize:12, fontWeight:700, color:'var(--text-2)', textTransform:'uppercase', letterSpacing:'0.07em', fontFamily:'var(--font-mono)' }}>
              📝 Notes
            </div>
            <button
              onClick={saveNotes}
              style={{
                fontSize:11, fontWeight:700,
                color: noteSaved ? 'var(--green)' : 'var(--text-3)',
                background: noteSaved ? 'var(--green-dim)' : 'var(--bg-2)',
                border:`1px solid ${noteSaved ? 'var(--green)44' : 'var(--border)'}`,
                borderRadius:'var(--radius-sm)', padding:'4px 12px',
                transition:'all 0.2s',
              }}
            >{noteSaved ? '✓ Saved' : 'Save'}</button>
          </div>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            onKeyDown={e => { if (e.ctrlKey && e.key==='s') { e.preventDefault(); saveNotes(); } }}
            placeholder="Add notes, deployment steps, links, or anything relevant..."
            style={{
              width:'100%', minHeight:180,
              background:'var(--bg-2)', border:'1px solid var(--border)',
              borderRadius:'var(--radius)', padding:'12px',
              fontSize:13, lineHeight:1.6, color:'var(--text-1)',
              resize:'vertical',
              transition:'border-color 0.15s',
            }}
            onFocus={e => e.target.style.borderColor='var(--border-bright)'}
            onBlur={e => e.target.style.borderColor='var(--border)'}
          />
          <div style={{ fontSize:10, fontFamily:'var(--font-mono)', color:'var(--text-3)', marginTop:5 }}>Ctrl+S to save</div>
        </div>
      </div>
    </div>
  );
}
