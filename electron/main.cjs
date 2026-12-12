const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { TelemetryStore, getDataDir } = require('./store.cjs');

let mainWindow = null;
let store = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1380,
    height: 880,
    minWidth: 1120,
    minHeight: 720,
    backgroundColor: '#0b0f14',
    autoHideMenuBar: true,
    title: 'HELLLOG — Super Earth Battlelog',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  store = new TelemetryStore((nextState) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('helllog:update', nextState);
    }
  });

  ipcMain.handle('helllog:getState', () => store.getState());

  ipcMain.handle('helllog:saveProfile', (_ev, patch) => store.updateProfile(patch));

  ipcMain.handle('helllog:editReportXp', (_ev, { sessionId, xp }) =>
    store.editReportXp(sessionId, xp)
  );

  ipcMain.handle('helllog:deleteReport', (_ev, sessionId) =>
    store.deleteReport(sessionId)
  );

  ipcMain.handle('helllog:refresh', () => store.getState());

  ipcMain.handle('helllog:openDataFolder', () => {
    const st = store.getState();
    return shell.openPath(getDataDir(st.profile));
  });

  ipcMain.handle('helllog:pickDataDir', async () => {
    const res = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory', 'createDirectory'],
    });
    if (res.canceled || !res.filePaths[0]) return null;
    return res.filePaths[0];
  });

  ipcMain.handle('helllog:pickImage', async () => {
    const res = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile'],
      filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }],
    });
    if (res.canceled || !res.filePaths[0]) return null;
    const file = res.filePaths[0];
    const ext = path.extname(file).toLowerCase().replace('.', '') || 'png';
    const mime = ext === 'jpg' ? 'jpeg' : ext;
    const b64 = fs.readFileSync(file).toString('base64');
    return `data:image/${mime};base64,${b64}`;
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (store) store.close();
  if (process.platform !== 'darwin') app.quit();
});
