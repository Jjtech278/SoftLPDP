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

  // CORRECCIÓN CRÍTICA PARA WINDOWS:
  // Usamos loadFile en producción para evitar errores de rutas con 'file://'
  if (app.isPackaged) {
    // Busca index.html dentro de la carpeta build
    mainWindow.loadFile(path.join(__dirname, 'build', 'index.html'));
  } else {
    // En desarrollo usa localhost
    mainWindow.loadURL('http://localhost:3000');
  }
}

ipcMain.handle('open-file', async (event, filePath) => {
  await shell.showItemInFolder(filePath);
});

function startPythonBackend() {
  let backendExecutable;
  let args = [];
  let options = {};

  if (app.isPackaged) {
    // MODO PRODUCCIÓN (Cliente)
    // El api.exe se guarda junto a los recursos del programa
    // process.resourcesPath en Windows suele ser 'C:\Program Files\App\resources'
    backendExecutable = path.join(process.resourcesPath, 'api.exe');
    options = { cwd: path.join(process.resourcesPath) };
  } else {
    // MODO DESARROLLO (Tú)
    const backendPath = path.join(__dirname, '../backend');
    backendExecutable = 'python';
    args = ['-m', 'app.main'];
    options = { cwd: backendPath, env: process.env };
  }

  // Lanzar el proceso
  console.log("Iniciando Backend desde:", backendExecutable);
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