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

export interface MockData {
  apps: AppUsage[];
  websites: WebsiteUsage[];
  hourlyActivity: HourlyActivity[];
  totalTime: number;
  activeApps: number;
  productivity: number;
}

export function generateMockData(): MockData {
  const apps: AppUsage[] = [
    {
      name: 'Visual Studio Code',
      category: 'Development',
      duration: 14420, // 4h 0m 20s
      percentage: 45,
      icon: '💻',
      color: '#ffffff'
    },
    {
      name: 'Google Chrome',
      category: 'Browser',
      duration: 10800, // 3h 0m 0s
      percentage: 34,
      icon: '🌐',
      color: '#ffffff'
    },
    {
      name: 'Figma',
      category: 'Design',
      duration: 5400, // 1h 30m 0s
      percentage: 17,
      icon: '🎨',
      color: '#ffffff'
    },
    {
      name: 'Slack',
      category: 'Communication',
      duration: 3600, // 1h 0m 0s
      percentage: 11,
      icon: '💬',
      color: '#ffffff'
    },
    {
      name: 'Spotify',
      category: 'Entertainment',
      duration: 2700, // 45m 0s
      percentage: 8,
      icon: '🎵',
      color: '#ffffff'
    },
    {
      name: 'Terminal',
      category: 'Development',
      duration: 2400, // 40m 0s
      percentage: 7,
      icon: '⚡',
      color: '#ffffff'
    },
    {
      name: 'Notion',
      category: 'Productivity',
      duration: 1800, // 30m 0s
      percentage: 6,
      icon: '📝',
      color: '#ffffff'
    },
    {
      name: 'Mail',
      category: 'Communication',
      duration: 1200, // 20m 0s
      percentage: 4,
      icon: '📧',
      color: '#ffffff'
    }
  ];

  const websites: WebsiteUsage[] = [
    {
      url: 'github.com',
      title: 'GitHub',
      duration: 7200, // 2h 0m 0s
      visits: 45,
      percentage: 40,
      favicon: '🔗'
    },
    {
      url: 'stackoverflow.com',
      title: 'Stack Overflow',
      duration: 3600, // 1h 0m 0s
      visits: 23,
      percentage: 20,
      favicon: '📚'
    },
    {
      url: 'youtube.com',
      title: 'YouTube',
      duration: 2700, // 45m 0s
      visits: 12,
      percentage: 15,
      favicon: '▶️'
    },
    {
      url: 'twitter.com',
      title: 'Twitter',
      duration: 1800, // 30m 0s
      visits: 34,
      percentage: 10,
      favicon: '🐦'
    },
    {
      url: 'figma.com',
      title: 'Figma',
      duration: 1500, // 25m 0s
      visits: 8,
      percentage: 8,
      favicon: '🎨'
    },
    {
      url: 'notion.so',
      title: 'Notion',
      duration: 900, // 15m 0s
      visits: 15,
      percentage: 5,
      favicon: '📋'
    },
    {
      url: 'reddit.com',
      title: 'Reddit',
      duration: 600, // 10m 0s
      visits: 7,
      percentage: 3,
      favicon: '🔴'
    }
  ];

  const hourlyActivity: HourlyActivity[] = [
    { hour: '00:00', minutes: 0, apps: 0 },
    { hour: '01:00', minutes: 0, apps: 0 },
    { hour: '02:00', minutes: 0, apps: 0 },
    { hour: '03:00', minutes: 0, apps: 0 },
    { hour: '04:00', minutes: 0, apps: 0 },
    { hour: '05:00', minutes: 0, apps: 0 },
    { hour: '06:00', minutes: 0, apps: 0 },
    { hour: '07:00', minutes: 0, apps: 0 },
    { hour: '08:00', minutes: 15, apps: 2 },
    { hour: '09:00', minutes: 58, apps: 4 },
    { hour: '10:00', minutes: 60, apps: 5 },
    { hour: '11:00', minutes: 55, apps: 6 },
    { hour: '12:00', minutes: 30, apps: 3 },
    { hour: '13:00', minutes: 45, apps: 4 },
    { hour: '14:00', minutes: 60, apps: 7 },
    { hour: '15:00', minutes: 60, apps: 6 },
    { hour: '16:00', minutes: 58, apps: 5 },
    { hour: '17:00', minutes: 52, apps: 4 },
    { hour: '18:00', minutes: 20, apps: 2 },
    { hour: '19:00', minutes: 10, apps: 1 },
    { hour: '20:00', minutes: 5, apps: 1 },
    { hour: '21:00', minutes: 0, apps: 0 },
    { hour: '22:00', minutes: 0, apps: 0 },
    { hour: '23:00', minutes: 0, apps: 0 },
  ];

  const totalTime = apps.reduce((sum, app) => sum + app.duration, 0);
  const activeApps = apps.length;
  const productivity = 72; // percentage

  return {
    apps,
    websites,
    hourlyActivity,
    totalTime,
    activeApps,
    productivity
  };
}
