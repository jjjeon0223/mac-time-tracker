import activeWin from 'active-win';
import { TimeTrackerDatabase } from './database';
import { AppActivity, WebsiteActivity, ActiveWindow } from './types';

// App categories mapping
const APP_CATEGORIES: { [key: string]: string } = {
  // Development
  'com.microsoft.VSCode': 'Development',
  'com.apple.dt.Xcode': 'Development',
  'com.jetbrains.intellij': 'Development',
  'com.sublimetext.3': 'Development',
  'com.github.atom': 'Development',
  'com.todesktop.230313mzl4w4u92': 'Development', // Cursor

  // Browsers
  'com.google.Chrome': 'Browser',
  'com.apple.Safari': 'Browser',
  'org.mozilla.firefox': 'Browser',
  'com.microsoft.edgemac': 'Browser',
  'com.brave.Browser': 'Browser',
  'company.thebrowser.Browser': 'Browser', // Arc

  // Design
  'com.figma.Desktop': 'Design',
  'com.bohemiancoding.sketch3': 'Design',
  'com.adobe.illustrator': 'Design',
  'com.adobe.Photoshop': 'Design',
  'com.adobe.AfterEffects': 'Design',

  // Communication
  'com.tinyspeck.slackmacgap': 'Communication',
  'us.zoom.xos': 'Communication',
  'com.microsoft.teams': 'Communication',
  'com.apple.mail': 'Communication',
  'com.discord.Discord': 'Communication',

  // Productivity
  'notion.id': 'Productivity',
  'com.apple.Notes': 'Productivity',
  'com.culturedcode.ThingsMac': 'Productivity',
  'com.if.Amphetamine': 'Productivity',
  'com.readdle.PDFExpert-Mac': 'Productivity',

  // Entertainment
  'com.spotify.client': 'Entertainment',
  'com.apple.TV': 'Entertainment',
  'com.apple.Music': 'Entertainment',

  // System
  'com.apple.Terminal': 'System',
  'com.apple.finder': 'System',
  'com.apple.systempreferences': 'System',
};

// App icons mapping (using emoji for simplicity)
const APP_ICONS: { [key: string]: string } = {
  'Development': '💻',
  'Browser': '🌐',
  'Design': '🎨',
  'Communication': '💬',
  'Productivity': '📝',
  'Entertainment': '🎵',
  'System': '⚙️',
  'Other': '📱',
};

export class ActivityTracker {
  private db: TimeTrackerDatabase;
  private currentApp: string | null = null;
  private currentUrl: string | null = null;
  private lastActivityTime: number = Date.now();
  private trackingInterval: NodeJS.Timeout | null = null;
  private isTracking: boolean = false;
  private readonly TRACKING_INTERVAL = 5000; // Check every 5 seconds
  private readonly IDLE_THRESHOLD = 120000; // 2 minutes of idle time

  constructor(db: TimeTrackerDatabase) {
    this.db = db;
  }

  start() {
    if (this.isTracking) return;

    console.log('Starting activity tracker...');
    this.isTracking = true;
    this.trackingInterval = setInterval(() => {
      this.checkActivity();
    }, this.TRACKING_INTERVAL);
  }

  stop() {
    console.log('Stopping activity tracker...');
    this.isTracking = false;
    if (this.trackingInterval) {
      clearInterval(this.trackingInterval);
      this.trackingInterval = null;
    }
    this.saveCurrentActivity();
  }

  private async checkActivity() {
    try {
      const window = await activeWin();

      if (!window) {
        // No active window detected
        this.handleIdle();
        return;
      }

      const now = Date.now();
      const currentDate = new Date().toISOString().split('T')[0];

      // Extract app information
      const appName = window.owner.name;
      const bundleId = window.owner.bundleId || '';
      const windowTitle = window.title;

      // Check if app changed
      const appIdentifier = `${appName}|${bundleId}`;
      if (this.currentApp !== appIdentifier) {
        // Save previous app activity
        this.saveCurrentActivity();

        // Start tracking new app
        this.currentApp = appIdentifier;
        this.lastActivityTime = now;
      }

      // For browsers, extract URL information
      if (this.isBrowserApp(bundleId)) {
        const url = this.extractUrlFromTitle(windowTitle);

        if (url && this.currentUrl !== url) {
          // Save previous website activity
          this.saveCurrentWebsite();

          // Start tracking new website
          this.currentUrl = url;
          this.lastActivityTime = now;
        }
      } else {
        if (this.currentUrl) {
          this.saveCurrentWebsite();
          this.currentUrl = null;
        }
      }

    } catch (error) {
      console.error('Error tracking activity:', error);
    }
  }

  private handleIdle() {
    const now = Date.now();
    const idleTime = now - this.lastActivityTime;

    if (idleTime > this.IDLE_THRESHOLD) {
      // User has been idle, save current activity
      this.saveCurrentActivity();
      this.saveCurrentWebsite();
      this.currentApp = null;
      this.currentUrl = null;
    }
  }

  private saveCurrentActivity() {
    if (!this.currentApp) return;

    const now = Date.now();
    const duration = Math.floor((now - this.lastActivityTime) / 1000); // in seconds

    if (duration < 1) return; // Don't save activities less than 1 second

    const [appName, bundleId] = this.currentApp.split('|');
    const category = this.getCategoryForApp(bundleId);
    const currentDate = new Date().toISOString().split('T')[0];

    const activity: AppActivity = {
      name: appName,
      bundleId,
      category,
      timestamp: Math.floor(this.lastActivityTime / 1000),
      duration,
      date: currentDate,
      icon: APP_ICONS[category] || APP_ICONS['Other'],
    };

    try {
      this.db.insertAppActivity(activity);
      console.log(`Saved app activity: ${appName} for ${duration}s`);
    } catch (error) {
      console.error('Error saving app activity:', error);
    }

    this.lastActivityTime = now;
  }

  private saveCurrentWebsite() {
    if (!this.currentUrl) return;

    const now = Date.now();
    const duration = Math.floor((now - this.lastActivityTime) / 1000);

    if (duration < 1) return;

    try {
      const url = new URL(this.currentUrl);
      const domain = url.hostname;
      const currentDate = new Date().toISOString().split('T')[0];

      const activity: WebsiteActivity = {
        url: this.currentUrl,
        title: domain, // We'll use domain as title for now
        domain,
        timestamp: Math.floor(this.lastActivityTime / 1000),
        duration,
        date: currentDate,
        favicon: '🔗',
      };

      this.db.insertWebsiteActivity(activity);
      console.log(`Saved website activity: ${domain} for ${duration}s`);
    } catch (error) {
      console.error('Error saving website activity:', error);
    }

    this.lastActivityTime = now;
  }

  private isBrowserApp(bundleId: string): boolean {
    const browserBundles = [
      'com.google.Chrome',
      'com.apple.Safari',
      'org.mozilla.firefox',
      'com.microsoft.edgemac',
      'com.brave.Browser',
      'company.thebrowser.Browser',
    ];

    return browserBundles.includes(bundleId);
  }

  private extractUrlFromTitle(title: string): string | null {
    // Try to extract URL from browser window title
    // Different browsers format titles differently

    // Chrome format: "Page Title - Google Chrome"
    // Safari format: "Page Title"
    // Firefox format: "Page Title — Mozilla Firefox"

    // Simple heuristic: if title contains common TLDs or patterns
    const urlPatterns = [
      /https?:\/\/[^\s]+/,
      /([a-z0-9-]+\.)+[a-z]{2,}/i,
    ];

    for (const pattern of urlPatterns) {
      const match = title.match(pattern);
      if (match) {
        let url = match[0];
        if (!url.startsWith('http')) {
          url = 'https://' + url;
        }
        return url;
      }
    }

    return null;
  }

  private getCategoryForApp(bundleId: string): string {
    return APP_CATEGORIES[bundleId] || 'Other';
  }

  getCurrentActivity(): { app: string | null; url: string | null } {
    return {
      app: this.currentApp,
      url: this.currentUrl,
    };
  }
}
