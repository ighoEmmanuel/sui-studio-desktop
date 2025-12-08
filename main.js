const { app, BrowserWindow, ipcMain, Menu, dialog } = require("electron");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");
const os = require("os");

let win;
const BASE_DIR = path.join(os.homedir(), "sui-studio");

// Ensure main folder exists
if (!fs.existsSync(BASE_DIR)) {
  fs.mkdirSync(BASE_DIR, { recursive: true });
}

function createWindow() {
  win = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // Open DevTools in development
  win.webContents.openDevTools();

  const devUrl = "http://localhost:3000";
  const nestedIndex = path.join(__dirname, "sui-studio-main", "index.tsx");

  win.loadURL(devUrl).catch(() => {
    if (fs.existsSync(nestedIndex)) {
      win.loadFile(nestedIndex);
    } else {
      const rootIndex = path.join(__dirname, "index.html");
      if (fs.existsSync(rootIndex)) {
        win.loadFile(rootIndex);
      } else {
        win.loadURL('data:text/html,<h2>Sui Studio</h2><p>No UI found.</p>');
      }
    }
  });

  Menu.setApplicationMenu(null);
  win.setMenuBarVisibility(false);
}

app.whenReady().then(createWindow);

// ---------------- Window Controls ----------------
ipcMain.on("window-minimize", () => win && win.minimize());
ipcMain.on("window-maximize", () => {
  if (!win) return;
  if (win.isMaximized()) win.unmaximize();
  else win.maximize();
});
ipcMain.on("window-close", () => win && win.close());

// ---------------- Terminal ----------------
ipcMain.handle("run-command", async (_, cmd) => {
  const shell = process.env.SHELL || "bash";
  const p = spawn(shell, ["-c", cmd], { cwd: process.env.HOME, env: process.env });

  return new Promise((resolve, reject) => {
    let output = "";

    p.stdout.on("data", (data) => {
      const text = data.toString();
      output += text;
      win.webContents.send("terminal-data", text);
    });

    p.stderr.on("data", (data) => {
      const text = data.toString();
      output += text;
      win.webContents.send("terminal-data", text);
    });

    p.on("close", (code) => resolve({ output, code }));
    p.on("error", reject);
  });
});

// ---------------- IDE Handlers ----------------

// CREATE NEW FILE
ipcMain.handle("ide:createFile", (_, filename) => {
  if (!filename.endsWith(".move")) filename += ".move";
  const fullPath = path.join(BASE_DIR, filename);

  const defaultContent = `// ${filename}\nmodule sui_studio::${filename.replace('.move', '')} {\n    // Your code here\n}\n`;
  fs.writeFileSync(fullPath, defaultContent); 
  return { success: true, path: fullPath, content: defaultContent, name: filename };
});

// OPEN FILE DIALOG
ipcMain.handle("ide:openFile", async () => {
  const result = await dialog.showOpenDialog({ 
    properties: ["openFile"],
    filters: [
      { name: 'Move Files', extensions: ['move'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  if (result.canceled) return { canceled: true };
  
  const filePath = result.filePaths[0];
  const content = fs.readFileSync(filePath, 'utf-8');
  const name = path.basename(filePath);
  
  return { 
    canceled: false, 
    path: filePath,
    name,
    content
  };
});

// OPEN FOLDER DIALOG
ipcMain.handle("ide:openFolder", async () => {
  const result = await dialog.showOpenDialog({ properties: ["openDirectory"] });
  if (result.canceled) return { canceled: true };
  return { canceled: false, path: result.filePaths[0] };
});

// READ FOLDER CONTENTS RECURSIVELY
function readFolderRecursive(folderPath, relativePath = '') {
  if (!fs.existsSync(folderPath)) return [];

  const items = [];
  const entries = fs.readdirSync(folderPath);

  for (const name of entries) {
    // Skip hidden files and node_modules
    if (name.startsWith('.') || name === 'node_modules') continue;

    const fullPath = path.join(folderPath, name);
    const relPath = relativePath ? `${relativePath}/${name}` : name;
    const stats = fs.lstatSync(fullPath);

    if (stats.isDirectory()) {
      items.push({
        id: `folder-${Date.now()}-${Math.random()}`,
        name,
        path: relPath,
        fullPath,
        type: 'folder',
        children: readFolderRecursive(fullPath, relPath)
      });
    } else {
      const ext = path.extname(name);
      let language = 'plaintext';
      if (ext === '.move') language = 'move';
      else if (ext === '.toml') language = 'toml';
      else if (ext === '.json') language = 'json';
      else if (ext === '.md') language = 'markdown';

      items.push({
        id: `file-${Date.now()}-${Math.random()}`,
        name,
        path: relPath,
        fullPath,
        type: 'file',
        language
      });
    }
  }

  return items;
}

ipcMain.handle("ide:readFolder", (_, folderPath) => {
  return readFolderRecursive(folderPath);
});

// READ FILE CONTENT
ipcMain.handle("ide:readFile", (_, filePath) => {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return { success: true, content };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// SAVE FILE
ipcMain.handle("ide:saveFile", (_, { path: filePath, content }) => {
  try {
    // Ensure directory exists
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    fs.writeFileSync(filePath, content, 'utf-8');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// DELETE FILE OR FOLDER
ipcMain.handle("ide:delete", (_, filePath) => {
  try {
    if (fs.lstatSync(filePath).isDirectory()) {
      fs.rmSync(filePath, { recursive: true, force: true });
    } else {
      fs.unlinkSync(filePath);
    }
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// RENAME FILE OR FOLDER
ipcMain.handle("ide:rename", (_, { oldPath, newPath }) => {
  try {
    fs.renameSync(oldPath, newPath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// CREATE FOLDER
ipcMain.handle("ide:createFolder", (_, folderPath) => {
  try {
    fs.mkdirSync(folderPath, { recursive: true });
    return { success: true, path: folderPath };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
