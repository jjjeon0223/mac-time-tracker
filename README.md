# TimeFlow - macOS Time Tracking App

A visually stunning and highly functional macOS time tracking application with a sleek, liquid-like aesthetic in dark mode. TimeFlow accurately monitors and records the duration of app usage and browsing activities with precise tracking down to seconds.

![TimeFlow](https://www.figma.com/design/MFQplXQv1a0BxrN4S2cpAr/Dark-Mode-Time-Tracker)

## Features

### Core Functionality
- **Real-time App Tracking**: Monitor active applications with second-level precision
- **Website Activity Tracking**: Track time spent on specific websites within browsers
- **Intelligent Categorization**: Automatically categorizes apps (Development, Design, Communication, etc.)
- **Productivity Analytics**: Calculate productivity scores based on app usage patterns
- **Hourly Activity Visualization**: See your activity patterns throughout the day
- **Historical Data**: Store and analyze up to 90 days of tracking data

### Beautiful UI
- **Dark Mode First**: Elegant dark theme with minimal color palette
- **Liquid Animations**: Smooth, fluid animations inspired by modern design
- **Real-time Updates**: Dashboard updates automatically every 10 seconds
- **Interactive Charts**: Visualize your time usage with beautiful charts
- **Responsive Design**: Optimized for various screen sizes

## Technology Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Desktop Framework**: Electron
- **UI Components**: Radix UI + TailwindCSS
- **Charts**: Recharts
- **Animations**: Framer Motion
- **Database**: SQLite (better-sqlite3)
- **Activity Tracking**: active-win for macOS window detection

## Installation

### Prerequisites
- Node.js 18+
- macOS 11 or later
- npm or yarn

### Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Development Mode (Browser)**
   ```bash
   npm run dev
   ```
   This will start the Vite dev server at http://localhost:3000. The app will run in browser mode with sample data.

3. **Run as Electron App (Real Tracking)**
   ```bash
   npm run electron:dev
   ```
   This launches the full Electron app with real activity tracking.

4. **Build for Production**
   ```bash
   npm run build
   ```
   This creates a distributable macOS app in the `release` folder.

## macOS Permissions

For TimeFlow to track your activity, you need to grant specific permissions:

### Required Permissions
1. **Screen Recording Permission**
   - Go to `System Preferences > Security & Privacy > Privacy > Screen Recording`
   - Add TimeFlow and enable it
   - This is required to detect active windows and applications

2. **Accessibility Permission** (if prompted)
   - Go to `System Preferences > Security & Privacy > Privacy > Accessibility`
   - Add TimeFlow and enable it

**Note**: The app will prompt you to grant these permissions on first launch.

## How It Works

### Activity Tracking
1. Every 5 seconds, TimeFlow checks the currently active window
2. It records:
   - Application name and bundle ID
   - Window title (for URL extraction in browsers)
   - Duration spent in that window
3. Activities are saved to a local SQLite database

### Browser Tracking
- For supported browsers (Chrome, Safari, Firefox, Edge, Brave, Arc)
- Extracts URLs from window titles
- Tracks time spent per domain
- Records visit counts

### Data Processing
- Activities are aggregated by app, category, and website
- Hourly statistics are calculated
- Productivity scores computed based on category weighting:
  - Productive categories (Development, Design, Productivity): 100%
  - Neutral categories (Browser, Communication): 50%
  - Other categories: 0%

### Data Storage
- Local SQLite database stored in app data directory
- Automatic cleanup of data older than 90 days
- No cloud sync - all data stays on your Mac

## Project Structure

```
mac-time-tracker/
├── electron/              # Electron main process
│   ├── main.ts           # Main process entry point
│   ├── preload.ts        # Preload script (IPC bridge)
│   ├── database.ts       # SQLite database layer
│   ├── tracker.ts        # Activity tracking service
│   ├── analytics.ts      # Data aggregation & analytics
│   └── types.ts          # TypeScript type definitions
├── src/                  # React frontend
│   ├── components/       # UI components
│   ├── hooks/           # React hooks (useTracking)
│   ├── types/           # TypeScript types
│   └── App.tsx          # Main app component
├── build/               # Build resources
│   └── entitlements.mac.plist  # macOS entitlements
└── package.json         # Project dependencies
```

## Key Components

### Backend (Electron)

- **`TimeTrackerDatabase`** (database.ts)
  - SQLite database management
  - CRUD operations for app and website activities
  - Hourly aggregation queries

- **`ActivityTracker`** (tracker.ts)
  - Uses `active-win` to detect active windows
  - Manages tracking intervals
  - Handles idle detection
  - Extracts URLs from browser titles

- **`AnalyticsService`** (analytics.ts)
  - Aggregates raw tracking data
  - Calculates statistics and productivity scores
  - Formats data for frontend consumption

### Frontend (React)

- **`useTracking` hook** (hooks/useTracking.ts)
  - Fetches tracking data from Electron backend
  - Handles real-time updates
  - Provides fallback to mock data in browser mode

- **`TimeTrackingDashboard`** (components/TimeTrackingDashboard.tsx)
  - Main dashboard view
  - Displays stats, charts, and lists
  - Real-time clock

- **`AnalyticsPage`** (components/AnalyticsPage.tsx)
  - Advanced analytics view
  - Category breakdowns
  - Heatmap visualizations

## Customization

### Adding App Categories

Edit `electron/tracker.ts` and add your apps to the `APP_CATEGORIES` map:

```typescript
const APP_CATEGORIES: { [key: string]: string } = {
  'com.yourapp.bundleid': 'YourCategory',
  // ...
};
```

Find bundle IDs using:
```bash
osascript -e 'id of app "AppName"'
```

### Adjusting Tracking Interval

In `electron/tracker.ts`, modify:
```typescript
private readonly TRACKING_INTERVAL = 5000; // milliseconds
```

### Changing Data Retention

In `electron/main.ts`, modify the cleanup interval:
```typescript
db.cleanupOldData(90); // days to keep
```

## Browser Support

Website tracking is supported for:
- Google Chrome
- Safari
- Firefox
- Microsoft Edge
- Brave Browser
- Arc Browser

## Privacy & Security

- **Local Only**: All data is stored locally on your Mac
- **No Analytics**: TimeFlow doesn't send any data to external servers
- **No Network Requests**: Works completely offline
- **Sandboxed**: Follows macOS security best practices
- **Open Source**: Full transparency of what data is collected

## Troubleshooting

### "Permission Denied" Errors
- Ensure Screen Recording permission is granted
- Restart the app after granting permissions

### No Data Being Tracked
- Check that permissions are granted in System Preferences
- Ensure the app is running (check menu bar)
- Look for errors in Console.app (filter by "TimeFlow")

### Database Issues
- Database location: `~/Library/Application Support/timeflow-tracker/`
- To reset: Delete `timetracker.db` and restart the app

### active-win Module Errors
- Ensure you're running on macOS 11+
- Rebuild native modules: `npm rebuild`
- Check that Xcode Command Line Tools are installed

## Development

### Project Scripts

```bash
npm run dev              # Start Vite dev server (browser mode)
npm run electron:dev     # Start Electron in development mode
npm run electron:build   # Build Electron app
npm run build           # Full build with Electron packaging
```

### Adding Features

1. **Backend**: Add methods to `database.ts`, `tracker.ts`, or `analytics.ts`
2. **IPC Bridge**: Expose methods in `preload.ts` and handle in `main.ts`
3. **Frontend**: Create hooks in `hooks/` and use in components

## Known Limitations

- **Browser URL Tracking**: Limited by window title format; may not work for all sites
- **macOS Only**: Uses macOS-specific APIs (active-win)
- **Single User**: Designed for individual use
- **English Only**: UI is currently in English

## Future Enhancements

- [ ] Custom productivity categories
- [ ] Weekly/monthly reports
- [ ] Export data to CSV/JSON
- [ ] Dark/light theme toggle
- [ ] Multiple date range selection
- [ ] App blocking/limiting features
- [ ] Notification summaries
- [ ] Menu bar widget

## Contributing

Contributions are welcome! Please feel free to submit pull requests.

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Credits

- UI Design inspired by [Aceternity UI](https://ui.aceternity.com/)
- Original Figma Design: https://www.figma.com/design/MFQplXQv1a0BxrN4S2cpAr/Dark-Mode-Time-Tracker
- Built with [Electron](https://www.electronjs.org/)
- Powered by [active-win](https://github.com/sindresorhus/active-win)

---

**Note**: This app requires macOS permissions to function properly. Always review and understand what permissions you're granting to applications.
