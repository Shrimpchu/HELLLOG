const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('helllog', {
  getState: () => ipcRenderer.invoke('helllog:getState'),
  saveProfile: (patch) => ipcRenderer.invoke('helllog:saveProfile', patch),
  editReportXp: (sessionId, xp) => ipcRenderer.invoke('helllog:editReportXp', { sessionId, xp }),
  deleteReport: (sessionId) => ipcRenderer.invoke('helllog:deleteReport', sessionId),
  refresh: () => ipcRenderer.invoke('helllog:refresh'),
  openDataFolder: () => ipcRenderer.invoke('helllog:openDataFolder'),
  pickDataDir: () => ipcRenderer.invoke('helllog:pickDataDir'),
  pickImage: () => ipcRenderer.invoke('helllog:pickImage'),
  onUpdate: (cb) => {
    const listener = (_ev, state) => cb(state);
    ipcRenderer.on('helllog:update', listener);
    return () => ipcRenderer.removeListener('helllog:update', listener);
  },
});
