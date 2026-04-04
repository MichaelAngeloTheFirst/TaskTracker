import { useState, useEffect, useCallback } from 'react';
import TitleBar from './components/TitleBar';
import Sidebar from './components/Sidebar';
import TicketBoard from './components/TicketBoard';
import TicketDetail from './components/TicketDetail';
import CreateTicketModal from './components/CreateTicketModal';

const isElectron = typeof window !== 'undefined' && window.electronAPI;

// Mock API for browser preview
const mockAPI = {
  loadData: async () => {
    // migrate old key to new key
    const old = localStorage.getItem('apriso-data');
    if (old) {
      localStorage.setItem('task-data', old);
      localStorage.removeItem('apriso-data');
    }
    const saved = localStorage.getItem('task-data');
    return saved ? JSON.parse(saved) : { tickets: [] };
  },
  saveData: async (data) => {
    localStorage.setItem('task-data', JSON.stringify(data));
    return true;
  },
  pickFiles: async () => {
    return [{ path: 'C:\\Packages\\example.zip', name: 'example.zip', size: 204800, addedAt: new Date().toISOString() }];
  },
  openFile: async () => {},
  openFileLocation: async () => {},
  windowMinimize: () => {},
  windowMaximize: () => {},
  windowClose: () => {},
};

const api = isElectron ? window.electronAPI : mockAPI;


export default function App() {
  const [tickets, setTickets] = useState([]);
  const [folders, setFolders] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterFolder, setFilterFolder] = useState('all');
  const [search, setSearch] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    api.loadData().then(data => {
      setTickets(data.tickets || []);
      setFolders(data.folders || []);
      setLoaded(true);
    });
  }, []);

  const persist = useCallback((updatedTickets, updatedFolders) => {
    const t = updatedTickets ?? tickets;
    const f = updatedFolders ?? folders;
    setTickets(t);
    if (updatedFolders !== undefined && updatedFolders !== null) setFolders(f);
    api.saveData({ tickets: t, folders: f });
  }, [tickets, folders]);

  const createFolder = (name) => {
    const folder = { id: Date.now().toString(), name, createdAt: new Date().toISOString() };
    const updated = [...folders, folder];
    setFolders(updated);
    api.saveData({ tickets, folders: updated });
  };

  const deleteFolder = (folderId) => {
    const updatedFolders = folders.filter(f => f.id !== folderId);
    const updatedTickets = tickets.map(t => t.folderId === folderId ? { ...t, folderId: null } : t);
    setFolders(updatedFolders);
    setTickets(updatedTickets);
    if (filterFolder === folderId) setFilterFolder('all');
    api.saveData({ tickets: updatedTickets, folders: updatedFolders });
  };

  const createTicket = (ticket) => {
    const newTicket = {
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'backlog',
      packages: [],
      notes: '',
      folderId: filterFolder !== 'all' ? filterFolder : null,
      ...ticket,
    };
    persist([newTicket, ...tickets], null);
    setSelectedId(newTicket.id);
    setShowCreate(false);
  };

  const updateTicket = (id, changes) => {
    persist(tickets.map(t => t.id === id ? { ...t, ...changes, updatedAt: new Date().toISOString() } : t), null);
  };

  const deleteTicket = (id) => {
    persist(tickets.filter(t => t.id !== id), null);
    if (selectedId === id) setSelectedId(null);
  };

  const addPackages = async (ticketId) => {
    const files = await api.pickFiles();
    if (!files.length) return;
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) return;
    const existing = ticket.packages.map(p => p.path);
    const newPkgs = files.filter(f => !existing.includes(f.path));
    updateTicket(ticketId, { packages: [...ticket.packages, ...newPkgs] });
  };

  const removePackage = (ticketId, pkgPath) => {
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) return;
    updateTicket(ticketId, { packages: ticket.packages.filter(p => p.path !== pkgPath) });
  };

  const filtered = tickets.filter(t => {
    const matchStatus = filterStatus === 'all' || t.status === filterStatus;
    const matchFolder = filterFolder === 'all' || t.folderId === filterFolder;
    const matchSearch = !search ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.urls && t.urls.some(u => u.url.toLowerCase().includes(search.toLowerCase()) || (u.label && u.label.toLowerCase().includes(search.toLowerCase()))));
    return matchStatus && matchFolder && matchSearch;
  });

  const selectedTicket = tickets.find(t => t.id === selectedId);

  if (!loaded) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'var(--bg-0)' }}>
      <div style={{ color:'var(--text-3)', fontFamily:'var(--font-mono)', fontSize:13 }}>loading...</div>
    </div>
  );

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100vh', background:'var(--bg-0)', overflow:'hidden' }}>
      <TitleBar api={api} />
      <div style={{ display:'flex', flex:1, overflow:'hidden' }}>
        <Sidebar
          tickets={tickets}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          filterFolder={filterFolder}
          setFilterFolder={setFilterFolder}
          folders={folders}
          onCreateFolder={createFolder}
          onDeleteFolder={deleteFolder}
          search={search}
          setSearch={setSearch}
          onCreateTicket={() => setShowCreate(true)}
        />
        <TicketBoard
          tickets={filtered}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onStatusChange={(id, status) => updateTicket(id, { status })}
        />
        {selectedTicket ? (
          <TicketDetail
            key={selectedTicket.id}
            ticket={selectedTicket}
            folders={folders}
            onUpdate={(changes) => updateTicket(selectedTicket.id, changes)}
            onDelete={() => deleteTicket(selectedTicket.id)}
            onAddPackages={() => addPackages(selectedTicket.id)}
            onRemovePackage={(path) => removePackage(selectedTicket.id, path)}
            onOpenFile={api.openFile}
            onOpenFileLocation={api.openFileLocation}
            onOpenUrl={api.openExternal || ((url) => window.open(url, '_blank'))}
          />
        ) : (
          <div style={{
            flex:1, display:'flex', alignItems:'center', justifyContent:'center',
            borderLeft:'1px solid var(--border)', background:'var(--bg-1)'
          }}>
            <div style={{ textAlign:'center', color:'var(--text-3)' }}>
              <div style={{ fontSize:40, marginBottom:12 }}>📦</div>
              <div style={{ fontFamily:'var(--font-mono)', fontSize:13 }}>select a task to view details</div>
            </div>
          </div>
        )}
      </div>
      {showCreate && (
        <CreateTicketModal
          onClose={() => setShowCreate(false)}
          onCreate={createTicket}
          folders={folders}
          defaultFolderId={filterFolder !== 'all' ? filterFolder : null}
        />
      )}
    </div>
  );
}
