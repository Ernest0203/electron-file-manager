const { app, BrowserWindow, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const isDev = process.env.NODE_ENV === 'development';

function createWindow() {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, '../preload/preload.js'),
    },
  });

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'));
  }

  // IPC handlers for file operations
  setupIpcHandlers(mainWindow);
}

// Setup IPC handlers
function setupIpcHandlers(mainWindow) {
  const { ipcMain } = require('electron');

  // Select folder dialog
  ipcMain.handle('select-folder', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory']
    });

    if (!result.canceled) {
      return result.filePaths[0];
    }
    return null;
  });

  // Read directory contents
  ipcMain.handle('read-directory', async (event, dirPath) => {
    try {
      const items = await fs.readdir(dirPath, { withFileTypes: true });

      const files = await Promise.all(
        items.map(async (item) => {
          const fullPath = path.join(dirPath, item.name);
          let stats;

          try {
            stats = await fs.stat(fullPath);
          } catch (error) {
            // If we can't get stats, skip this item
            return null;
          }

          return {
            name: item.name,
            path: fullPath,
            isDirectory: item.isDirectory(),
            size: stats.size,
            modified: stats.mtime.toISOString(),
            type: item.isDirectory() ? 'folder' :
                  path.extname(item.name).toLowerCase() || 'file'
          };
        })
      );

      return files.filter(file => file !== null);
    } catch (error) {
      console.error('Error reading directory:', error);
      throw error;
    }
  });

  // Open file with default application
  ipcMain.handle('open-file', async (event, filePath) => {
    try {
      await shell.openPath(filePath);
      return true;
    } catch (error) {
      console.error('Error opening file:', error);
      throw error;
    }
  });

  // Delete file or directory
  ipcMain.handle('delete-file', async (event, filePath) => {
    try {
      const stats = await fs.stat(filePath);

      if (stats.isDirectory()) {
        await fs.rmdir(filePath, { recursive: true });
      } else {
        await fs.unlink(filePath);
      }

      return true;
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  });

  // Rename file or directory
  ipcMain.handle('rename-file', async (event, oldPath, newPath) => {
    try {
      await fs.rename(oldPath, newPath);
      return true;
    } catch (error) {
      console.error('Error renaming file:', error);
      throw error;
    }
  });

  // Get file stats
  ipcMain.handle('get-file-stats', async (event, filePath) => {
    try {
      const stats = await fs.stat(filePath);
      return {
        size: stats.size,
        created: stats.birthtime.toISOString(),
        modified: stats.mtime.toISOString(),
        isDirectory: stats.isDirectory()
      };
    } catch (error) {
      console.error('Error getting file stats:', error);
      throw error;
    }
  });
}

// This method will be called when Electron has finished initialization
app.whenReady().then(createWindow);

// Quit when all windows are closed, except on macOS
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
