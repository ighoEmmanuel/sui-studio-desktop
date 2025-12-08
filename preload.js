import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("api", {
  runCommand: (cmd) => ipcRenderer.invoke("run-command", cmd),
  onTerminalData: (callback) =>
    ipcRenderer.on("terminal-data", (_, data) => callback(data))
});





contextBridge.exposeInMainWorld("electronAPI", {
  minimize: () => ipcRenderer.send("window-minimize"),
  maximize: () => ipcRenderer.send("window-maximize"),
  close: () => ipcRenderer.send("window-close"),
});


contextBridge.exposeInMainWorld("sui", {
  createFile: (name) => ipcRenderer.invoke("ide:createFile", name),
  openFile: () => ipcRenderer.invoke("ide:openFile"),
  openFolder: () => ipcRenderer.invoke("ide:openFolder"),
  readFolder: (folderPath) => ipcRenderer.invoke("ide:readFolder", folderPath),
  readFile: (filePath) => ipcRenderer.invoke("ide:readFile", filePath),
  saveFile: (path, content) => ipcRenderer.invoke("ide:saveFile", { path, content }),
  deleteFile: (path) => ipcRenderer.invoke("ide:delete", path),
  renameFile: (oldPath, newPath) => ipcRenderer.invoke("ide:rename", { oldPath, newPath }),
  createFolder: (path) => ipcRenderer.invoke("ide:createFolder", path),
});

console.log('Preload script loaded successfully. window.sui is available.');
