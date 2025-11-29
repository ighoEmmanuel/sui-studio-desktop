const { app, BrowserWindow, ipcMain, Menu } = require("electron"); // <-- add Menu
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");

let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // Try to load the Vite dev server first (useful during development).
  // If it's not available, fall back to the nested Vite scaffold's index.html
  // or a simple data page to avoid a blank window.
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
        // last resort: show a minimal message so window isn't blank
        win.loadURL('data:text/html,<h2>Sui Studio</h2><p>No UI found. Run the frontend dev server or build the app.</p>');
      }
    }
  });

  Menu.setApplicationMenu(null);
  win.setMenuBarVisibility(false);
}

app.whenReady().then(() => {
  createWindow();

  const template = [
    {
      label: "File",
      submenu: [
        {
          label: "Cancel Terminal",
          accelerator: "CmdOrCtrl+C",
          click: () => {
            win.webContents.send("menu-cancel");
          }
        },
        {
          label: "Quit",
          accelerator: "CmdOrCtrl+Q",
          click: () => app.quit()
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
});


app.commandLine.appendSwitch('disable-gpu');

ipcMain.handle("run-command", async (_, cmd) => {
  const shell = process.env.SHELL || "bash";

  const p = spawn(shell, ["-c", cmd], {
    cwd: process.env.HOME,
    env: process.env,
  });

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

