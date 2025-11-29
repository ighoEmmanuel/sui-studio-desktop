import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("api", {
  runCommand: (cmd) => ipcRenderer.invoke("run-command", cmd),
  onTerminalData: (callback) =>
    ipcRenderer.on("terminal-data", (_, data) => callback(data))
});


contextBridge.exposeInMainWorld("electronAPI", {
  onMenuCancel: (cb) => ipcRenderer.on("menu-cancel", cb)
});
