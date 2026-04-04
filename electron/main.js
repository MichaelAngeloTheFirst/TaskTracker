const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const Store = require('electron-store');
const { autoUpdater } = require('electron-updater');

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

const store = new Store({
  defaults: { tickets: [], folders: [] }
});

function createWindow() {
  const isMac = process.platform === 'darwin';

  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 900,
    minHeight: 600,
    // On macOS: use titleBarStyle 'hiddenInset' so native traffic lights show
    // On Windows: fully frameless with custom controls
    frame: isMac,
    titleBarStyle: isMac ? 'hiddenInset' : 'hidden',
    trafficLightPosition: isMac ? { x: 16, y: 14 } : undefined,
    backgroundColor: '#0f1117',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) {
    win.loadURL('http://localhost:3000');
  } else {
    win.loadFile(path.join(__dirname, '../build/index.html'));
  }
}

// macOS: keep app alive after all windows are closed (re-open on dock click)
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

app.whenReady().then(() => {
  createWindow();

  if (!isDev) {
    autoUpdater.checkForUpdatesAndNotify();
  }
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

autoUpdater.on('update-downloaded', () => {
  dialog.showMessageBox({
    type: 'info',
    title: 'Update ready',
    message: 'A new version has been downloaded. Restart the app to apply the update.',
    buttons: ['Restart', 'Later']
  }).then(({ response }) => {
    if (response === 0) autoUpdater.quitAndInstall();
  });
});

// IPC Handlers
ipcMain.handle('load-data', () => store.store);
ipcMain.handle('save-data', (_, data) => { store.set(data); return true; });

ipcMain.handle('pick-files', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'Task Packages', extensions: ['zip', 'pkg', 'apk', 'gapk', 'xml', 'json'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  if (result.canceled) return [];
  return result.filePaths.map(fp => ({
    path: fp,
    name: path.basename(fp),
    size: fs.statSync(fp).size,
    addedAt: new Date().toISOString()
  }));
});

ipcMain.handle('open-file', async (_, filePath) => {
  const result = await shell.openPath(filePath);
  return result;
});

ipcMain.handle('open-file-location', async (_, filePath) => {
  shell.showItemInFolder(filePath);
  return true;
});

ipcMain.handle('open-external', async (_, url) => {
  shell.openExternal(url);
  return true;
});

ipcMain.handle('window-minimize', (event) => {
  BrowserWindow.fromWebContents(event.sender).minimize();
});
ipcMain.handle('window-maximize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  win.isMaximized() ? win.unmaximize() : win.maximize();
});
ipcMain.handle('window-close', (event) => {
  BrowserWindow.fromWebContents(event.sender).close();
});
