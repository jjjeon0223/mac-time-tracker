// Type definitions matching the Electron backend

export interface AppUsage {
  name: string;
  category: string;
  duration: number; // in seconds
  percentage: number;
  icon: string;
  color: string;
}

export interface WebsiteUsage {
  url: string;
  title: string;
  domain?: string;
  duration: number; // in seconds
  visits: number;
  percentage: number;
  favicon: string;
}

export interface HourlyActivity {
  hour: string;
  minutes: number;
  apps: number;
}

export interface TrackingData {
  apps: AppUsage[];
  websites: WebsiteUsage[];
  hourlyActivity: HourlyActivity[];
  totalTime: number;
  activeApps: number;
  productivity: number;
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    electronAPI?: {
      getTrackingData: (date: string) => Promise<TrackingData>;
      getTrackingDataForDateRange: (startDate: string, endDate: string) => Promise<TrackingData>;
      getTopApps: (date: string, limit: number) => Promise<any[]>;
      getTopWebsites: (date: string, limit: number) => Promise<any[]>;
      getCategoryBreakdown: (date: string) => Promise<any[]>;
      getCurrentActivity: () => Promise<{ app: string | null; url: string | null }>;
      startTracking: () => Promise<void>;
      stopTracking: () => Promise<void>;
      onTrackingUpdate: (callback: (data: TrackingData) => void) => void;
      removeTrackingUpdateListener: () => void;
    };
  }
}

export {};
