const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform, // 'win32', 'darwin', 'linux'
  loadData: () => ipcRenderer.invoke('load-data'),
  saveData: (data) => ipcRenderer.invoke('save-data', data),
  pickFiles: () => ipcRenderer.invoke('pick-files'),
  openFile: (path) => ipcRenderer.invoke('open-file', path),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  openFileLocation: (path) => ipcRenderer.invoke('open-file-location', path),
  windowMinimize: () => ipcRenderer.invoke('window-minimize'),
  windowMaximize: () => ipcRenderer.invoke('window-maximize'),
  windowClose: () => ipcRenderer.invoke('window-close'),
});
