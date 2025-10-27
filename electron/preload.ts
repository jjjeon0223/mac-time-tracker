import { contextBridge, ipcRenderer } from 'electron';
import { TrackingData } from './types';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Tracking data
  getTrackingData: (date: string): Promise<TrackingData> =>
    ipcRenderer.invoke('get-tracking-data', date),

  getTrackingDataForDateRange: (startDate: string, endDate: string): Promise<TrackingData> =>
    ipcRenderer.invoke('get-tracking-data-range', startDate, endDate),

  // Top apps and websites
  getTopApps: (date: string, limit: number): Promise<any[]> =>
    ipcRenderer.invoke('get-top-apps', date, limit),

  getTopWebsites: (date: string, limit: number): Promise<any[]> =>
    ipcRenderer.invoke('get-top-websites', date, limit),

  // Category breakdown
  getCategoryBreakdown: (date: string): Promise<any[]> =>
    ipcRenderer.invoke('get-category-breakdown', date),

  // Current activity
  getCurrentActivity: (): Promise<{ app: string | null; url: string | null }> =>
    ipcRenderer.invoke('get-current-activity'),

  // Control tracking
  startTracking: (): Promise<void> =>
    ipcRenderer.invoke('start-tracking'),

  stopTracking: (): Promise<void> =>
    ipcRenderer.invoke('stop-tracking'),

  // Listen to tracking updates
  onTrackingUpdate: (callback: (data: any) => void) => {
    ipcRenderer.on('tracking-update', (_event, data) => callback(data));
  },

  removeTrackingUpdateListener: () => {
    ipcRenderer.removeAllListeners('tracking-update');
  },
});

// Type definitions for TypeScript
declare global {
  interface Window {
    electronAPI: {
      getTrackingData: (date: string) => Promise<TrackingData>;
      getTrackingDataForDateRange: (startDate: string, endDate: string) => Promise<TrackingData>;
      getTopApps: (date: string, limit: number) => Promise<any[]>;
      getTopWebsites: (date: string, limit: number) => Promise<any[]>;
      getCategoryBreakdown: (date: string) => Promise<any[]>;
      getCurrentActivity: () => Promise<{ app: string | null; url: string | null }>;
      startTracking: () => Promise<void>;
      stopTracking: () => Promise<void>;
      onTrackingUpdate: (callback: (data: any) => void) => void;
      removeTrackingUpdateListener: () => void;
    };
  }
}
