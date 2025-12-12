const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;
let apiProcess = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    titleBarStyle: 'hiddenInset',
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'public/favicon.ico')
  });

  // En producción carga el archivo compilado, en dev carga localhost
  const startUrl = app.isPackaged 
    ? `file://${path.join(__dirname, '../build/index.html')}` 
    : 'http://localhost:3000';

  mainWindow.loadURL(startUrl);
}

// --- MANEJO DE ARCHIVOS ---
ipcMain.handle('open-file', async (event, filePath) => {
  await shell.showItemInFolder(filePath);
});

// --- LANZAR BACKEND (LÓGICA HÍBRIDA) ---
function startPythonBackend() {
  let backendExecutable;
  let args = [];
  let options = {};

  if (app.isPackaged) {
    // MODO PRODUCCIÓN (Cliente)
    // El api.exe estará en la carpeta resources del instalador
    backendExecutable = path.join(process.resourcesPath, 'api.exe');
    options = { cwd: path.join(process.resourcesPath) };
    console.log("Iniciando backend desde:", backendExecutable);
  } else {
    // MODO DESARROLLO (Tú)
    const backendPath = path.join(__dirname, '../backend');
    backendExecutable = 'python';
    args = ['-m', 'app.main'];
    options = { cwd: backendPath, env: process.env };
  }

  apiProcess = spawn(backendExecutable, args, options);

  apiProcess.stdout.on('data', (data) => console.log(`Backend: ${data}`));
  apiProcess.stderr.on('data', (data) => console.error(`Error Backend: ${data}`));
}

app.whenReady().then(() => {
  startPythonBackend();
  createWindow();
});

app.on('will-quit', () => {
  if (apiProcess) apiProcess.kill();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});