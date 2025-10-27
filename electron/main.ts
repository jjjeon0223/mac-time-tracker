import { app, BrowserWindow, ipcMain, Menu } from 'electron';
import path from 'path';
import { TimeTrackerDatabase } from './database';
import { ActivityTracker } from './tracker';
import { AnalyticsService } from './analytics';

let mainWindow: BrowserWindow | null = null;
let db: TimeTrackerDatabase;
let tracker: ActivityTracker;
let analytics: AnalyticsService;

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 700,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  // Create custom menu
  const template: any[] = [
    {
      label: 'TimeFlow',
      submenu: [
        { role: 'about' },
        { type: 'separator' },
        { role: 'services' },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideothers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'zoom' },
        { type: 'separator' },
        { role: 'front' },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);

  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function setupIpcHandlers() {
  // Get tracking data
  ipcMain.handle('get-tracking-data', async (_event, date: string) => {
    try {
      return analytics.getTrackingDataForDate(date);
    } catch (error) {
      console.error('Error getting tracking data:', error);
      return null;
    }
  });

  ipcMain.handle('get-tracking-data-range', async (_event, startDate: string, endDate: string) => {
    try {
      return analytics.getTrackingDataForDateRange(startDate, endDate);
    } catch (error) {
      console.error('Error getting tracking data range:', error);
      return null;
    }
  });

  // Get top apps
  ipcMain.handle('get-top-apps', async (_event, date: string, limit: number) => {
    try {
      return analytics.getTopApps(date, limit);
    } catch (error) {
      console.error('Error getting top apps:', error);
      return [];
    }
  });

  // Get top websites
  ipcMain.handle('get-top-websites', async (_event, date: string, limit: number) => {
    try {
      return analytics.getTopWebsites(date, limit);
    } catch (error) {
      console.error('Error getting top websites:', error);
      return [];
    }
  });

  // Get category breakdown
  ipcMain.handle('get-category-breakdown', async (_event, date: string) => {
    try {
      return analytics.getCategoryBreakdown(date);
    } catch (error) {
      console.error('Error getting category breakdown:', error);
      return [];
    }
  });

  // Get current activity
  ipcMain.handle('get-current-activity', async () => {
    try {
      return tracker.getCurrentActivity();
    } catch (error) {
      console.error('Error getting current activity:', error);
      return { app: null, url: null };
    }
  });

  // Control tracking
  ipcMain.handle('start-tracking', async () => {
    tracker.start();
  });

  ipcMain.handle('stop-tracking', async () => {
    tracker.stop();
  });
}

// Request screen recording permission on macOS
async function requestPermissions() {
  if (process.platform === 'darwin') {
    const { systemPreferences } = require('electron');

    try {
      // Check if we have screen recording permission
      const status = systemPreferences.getMediaAccessStatus('screen');

      if (status !== 'granted') {
        console.log('Screen recording permission required for activity tracking');
        console.log('Please grant permission in System Preferences > Security & Privacy > Privacy > Screen Recording');
      }
    } catch (error) {
      console.error('Error checking permissions:', error);
    }
  }
}

app.whenReady().then(async () => {
  console.log('App starting...');

  // Request permissions
  await requestPermissions();

  // Initialize database
  db = new TimeTrackerDatabase();
  console.log('Database initialized');

  // Initialize tracker
  tracker = new ActivityTracker(db);
  console.log('Tracker initialized');

  // Initialize analytics
  analytics = new AnalyticsService(db);
  console.log('Analytics initialized');

  // Setup IPC handlers
  setupIpcHandlers();

  // Create window
  createWindow();

  // Start tracking
  tracker.start();

  // Send tracking updates to renderer every 10 seconds
  setInterval(() => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      const today = new Date().toISOString().split('T')[0];
      const data = analytics.getTrackingDataForDate(today);
      mainWindow.webContents.send('tracking-update', data);
    }
  }, 10000);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    tracker.stop();
    db.close();
    app.quit();
  }
});

app.on('before-quit', () => {
  tracker.stop();
  db.close();
});

// Cleanup old data once a day
setInterval(() => {
  db.cleanupOldData(90); // Keep 90 days of data
}, 24 * 60 * 60 * 1000);
