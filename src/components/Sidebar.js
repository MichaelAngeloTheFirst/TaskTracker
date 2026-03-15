import { useState } from 'react';

const STATUS_FILTERS = [
  { key: 'all', label: 'All Tickets' },
  { key: 'backlog', label: 'Backlog' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'internal_qa', label: 'Tested on Internal QA' },
  { key: 'client_qa', label: 'Tested on Client QA' },
  { key: 'deployed', label: 'Deployed' },
];

const STATUS_COLORS = {
  backlog: 'var(--text-3)',
  in_progress: 'var(--accent)',
  internal_qa: 'var(--yellow)',
  client_qa: 'var(--purple)',
  deployed: 'var(--green)',
};

export default function Sidebar({ tickets, filterStatus, setFilterStatus, filterFolder, setFilterFolder, folders, onCreateFolder, onDeleteFolder, search, setSearch, onCreateTicket }) {
  const [newFolderName, setNewFolderName] = useState('');
  const [showFolderInput, setShowFolderInput] = useState(false);
  const [confirmDeleteFolder, setConfirmDeleteFolder] = useState(null);

  const counts = STATUS_FILTERS.reduce((acc, f) => {
    const folderTickets = filterFolder === 'all' ? tickets : tickets.filter(t => t.folderId === filterFolder);
    acc[f.key] = f.key === 'all' ? folderTickets.length : folderTickets.filter(t => t.status === f.key).length;
    return acc;
  }, {});

  const submitFolder = () => {
    if (!newFolderName.trim()) return;
    onCreateFolder(newFolderName.trim());
    setNewFolderName('');
    setShowFolderInput(false);
  };

  return (
    <div style={{
      width: 220,
      background: 'var(--bg-1)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      overflow: 'hidden',
    }}>
      {/* Search */}
      <div style={{ padding: '16px 14px 10px' }}>
        <div style={{
          background: 'var(--bg-2)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '7px 10px',
        }}>
          <span style={{ color: 'var(--text-3)', fontSize: 12 }}>🔍</span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="search tickets..."
            style={{ flex: 1, fontSize: 12, color: 'var(--text-1)' }}
          />
        </div>
      </div>

      {/* Create button */}
      <div style={{ padding: '0 14px 16px' }}>
        <button
          onClick={onCreateTicket}
          style={{
            width: '100%',
            background: 'linear-gradient(135deg, var(--accent), #6a5af9)',
            color: '#fff',
            borderRadius: 'var(--radius-sm)',
            padding: '9px 0',
            fontWeight: 700,
            fontSize: 13,
            letterSpacing: '0.02em',
            transition: 'opacity 0.15s, transform 0.1s',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          <span style={{ fontSize: 16, lineHeight: 1 }}>+</span> New Ticket
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '0 8px' }}>

        {/* Folders section */}
        <div style={{ padding: '0 6px 6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-3)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Folders
          </div>
          <button
            onClick={() => setShowFolderInput(v => !v)}
            title="New folder"
            style={{
              fontSize: 14, color: 'var(--text-3)', background: 'transparent',
              border: 'none', lineHeight: 1, padding: '0 2px',
              transition: 'color 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
          >+</button>
        </div>

        {showFolderInput && (
          <div style={{ padding: '0 2px 8px', display: 'flex', gap: 4 }}>
            <input
              autoFocus
              value={newFolderName}
              onChange={e => setNewFolderName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') submitFolder(); if (e.key === 'Escape') { setShowFolderInput(false); setNewFolderName(''); } }}
              placeholder="Folder name..."
              style={{
                flex: 1, fontSize: 12, padding: '5px 8px',
                background: 'var(--bg-2)', border: '1px solid var(--accent)',
                borderRadius: 'var(--radius-sm)', color: 'var(--text-1)',
              }}
            />
            <button
              onClick={submitFolder}
              style={{
                fontSize: 11, padding: '5px 8px', fontWeight: 700,
                background: 'var(--accent-dim)', color: 'var(--accent)',
                border: '1px solid var(--accent)44', borderRadius: 'var(--radius-sm)',
              }}
            >Add</button>
          </div>
        )}

        {/* All folders option */}
        <FolderItem
          label="All Folders"
          active={filterFolder === 'all'}
          count={tickets.length}
          onClick={() => setFilterFolder('all')}
        />

        {folders.map(folder => (
          <div key={folder.id} style={{ position: 'relative' }}>
            {confirmDeleteFolder === folder.id ? (
              <div style={{ display: 'flex', gap: 4, padding: '4px 4px', marginBottom: 2 }}>
                <span style={{ fontSize: 11, color: 'var(--text-3)', flex: 1, alignSelf: 'center', fontFamily: 'var(--font-mono)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Delete "{folder.name}"?</span>
                <button onClick={() => { onDeleteFolder(folder.id); setConfirmDeleteFolder(null); }} style={{ fontSize: 10, color: 'var(--red)', background: 'var(--red-dim)', border: '1px solid var(--red)33', borderRadius: 'var(--radius-sm)', padding: '2px 6px', fontWeight: 700 }}>Yes</button>
                <button onClick={() => setConfirmDeleteFolder(null)} style={{ fontSize: 10, color: 'var(--text-2)', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '2px 6px' }}>No</button>
              </div>
            ) : (
              <FolderItem
                label={folder.name}
                active={filterFolder === folder.id}
                count={tickets.filter(t => t.folderId === folder.id).length}
                onClick={() => setFilterFolder(folder.id)}
                onDelete={() => setConfirmDeleteFolder(folder.id)}
              />
            )}
          </div>
        ))}

        {/* Divider */}
        <div style={{ height: 1, background: 'var(--border)', margin: '8px 6px 10px' }} />

        {/* Status filters */}
        <div style={{ padding: '0 6px 6px' }}>
          <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-3)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Status
          </div>
        </div>

        {STATUS_FILTERS.map(f => {
          const active = filterStatus === f.key;
          const color = f.key === 'all' ? 'var(--text-2)' : STATUS_COLORS[f.key];
          return (
            <button
              key={f.key}
              onClick={() => setFilterStatus(f.key)}
              style={{
                width: '100%',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '8px 10px',
                borderRadius: 'var(--radius-sm)',
                background: active ? 'var(--bg-3)' : 'transparent',
                color: active ? 'var(--text-1)' : 'var(--text-2)',
                fontSize: 13,
                fontWeight: active ? 700 : 400,
                transition: 'background 0.15s',
                marginBottom: 2,
                border: active ? '1px solid var(--border)' : '1px solid transparent',
              }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--bg-2)'; }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {f.key !== 'all' && <div style={{ width: 7, height: 7, borderRadius: '50%', background: color, flexShrink: 0 }} />}
                {f.label}
              </div>
              <span style={{
                fontSize: 10,
                fontFamily: 'var(--font-mono)',
                background: active ? 'var(--bg-4)' : 'var(--bg-2)',
                color: active ? color : 'var(--text-3)',
                padding: '1px 6px', borderRadius: 99,
              }}>{counts[f.key]}</span>
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div style={{ padding: 14, borderTop: '1px solid var(--border)' }}>
        <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-3)', textAlign: 'center' }}>
          {tickets.length} total ticket{tickets.length !== 1 ? 's' : ''}
        </div>
      </div>
    </div>
  );
}

function FolderItem({ label, active, count, onClick, onDelete }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '8px 10px',
        borderRadius: 'var(--radius-sm)',
        background: active ? 'var(--bg-3)' : hovered ? 'var(--bg-2)' : 'transparent',
        color: active ? 'var(--text-1)' : 'var(--text-2)',
        fontSize: 13,
        fontWeight: active ? 700 : 400,
        transition: 'background 0.15s',
        marginBottom: 2,
        border: active ? '1px solid var(--border)' : '1px solid transparent',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
        <span style={{ fontSize: 12, flexShrink: 0 }}>📁</span>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
        <span style={{
          fontSize: 10, fontFamily: 'var(--font-mono)',
          background: active ? 'var(--bg-4)' : 'var(--bg-2)',
          color: 'var(--text-3)',
          padding: '1px 6px', borderRadius: 99,
        }}>{count}</span>
        {onDelete && hovered && (
          <span
            onClick={e => { e.stopPropagation(); onDelete(); }}
            style={{ fontSize: 11, color: 'var(--text-3)', lineHeight: 1, padding: '0 2px', transition: 'color 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--red)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
          >✕</span>
        )}
      </div>
    </button>
  );
}
