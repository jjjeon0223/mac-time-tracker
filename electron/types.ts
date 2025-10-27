// Type definitions for the time tracker

export interface AppActivity {
  id?: number;
  name: string;
  bundleId: string;
  category: string;
  timestamp: number;
  duration: number; // in seconds
  date: string; // YYYY-MM-DD format
  icon?: string;
}

export interface WebsiteActivity {
  id?: number;
  url: string;
  title: string;
  domain: string;
  timestamp: number;
  duration: number; // in seconds
  date: string; // YYYY-MM-DD format
  favicon?: string;
}

export interface DailyStats {
  date: string;
  totalTime: number;
  activeApps: number;
  productivity: number;
}

export interface AppUsageSummary {
  name: string;
  category: string;
  duration: number;
  percentage: number;
  icon: string;
  color: string;
}

export interface WebsiteUsageSummary {
  url: string;
  title: string;
  domain: string;
  duration: number;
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
  apps: AppUsageSummary[];
  websites: WebsiteUsageSummary[];
  hourlyActivity: HourlyActivity[];
  totalTime: number;
  activeApps: number;
  productivity: number;
}

export interface ActiveWindow {
  title: string;
  owner: {
    name: string;
    bundleId: string;
  };
  url?: string;
  platform: string;
}
