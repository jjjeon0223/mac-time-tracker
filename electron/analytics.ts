import { TimeTrackerDatabase } from './database';
import { TrackingData, AppUsageSummary, WebsiteUsageSummary, HourlyActivity } from './types';

export class AnalyticsService {
  private db: TimeTrackerDatabase;

  constructor(db: TimeTrackerDatabase) {
    this.db = db;
  }

  getTrackingDataForDate(date: string): TrackingData {
    // Get app summary
    const appData = this.db.getAppSummaryByDate(date) as any[];
    const totalAppTime = appData.reduce((sum, app) => sum + (app.total_duration || 0), 0);

    const apps: AppUsageSummary[] = appData.map(app => ({
      name: app.name,
      category: app.category,
      duration: app.total_duration,
      percentage: totalAppTime > 0 ? Math.round((app.total_duration / totalAppTime) * 100) : 0,
      icon: app.icon || '📱',
      color: this.getCategoryColor(app.category),
    }));

    // Get website summary
    const websiteData = this.db.getWebsiteSummaryByDate(date) as any[];
    const totalWebTime = websiteData.reduce((sum, site) => sum + (site.total_duration || 0), 0);

    const websites: WebsiteUsageSummary[] = websiteData.map(site => ({
      url: site.url,
      title: this.formatDomainTitle(site.domain),
      domain: site.domain,
      duration: site.total_duration,
      visits: site.visit_count,
      percentage: totalWebTime > 0 ? Math.round((site.total_duration / totalWebTime) * 100) : 0,
      favicon: site.favicon || '🔗',
    }));

    // Get hourly activity
    const hourlyData = this.db.getHourlyActivityByDate(date) as any[];
    const hourlyActivity: HourlyActivity[] = this.fillHourlyData(hourlyData);

    // Calculate stats
    const activeApps = new Set(appData.map(app => app.name)).size;
    const productivity = this.calculateProductivity(apps);

    return {
      apps,
      websites,
      hourlyActivity,
      totalTime: totalAppTime,
      activeApps,
      productivity,
    };
  }

  getTrackingDataForDateRange(startDate: string, endDate: string): TrackingData {
    // This is a more complex aggregation for date ranges
    // For now, we'll implement a simple version that gets today's data
    // You can extend this to properly aggregate across date ranges
    return this.getTrackingDataForDate(startDate);
  }

  private fillHourlyData(hourlyData: any[]): HourlyActivity[] {
    const result: HourlyActivity[] = [];
    const dataMap = new Map(hourlyData.map(item => [item.hour, item]));

    for (let hour = 0; hour < 24; hour++) {
      const hourStr = `${hour.toString().padStart(2, '0')}:00`;
      const data = dataMap.get(hourStr);

      result.push({
        hour: hourStr,
        minutes: data ? Math.round(data.minutes) : 0,
        apps: data ? data.apps : 0,
      });
    }

    return result;
  }

  private calculateProductivity(apps: AppUsageSummary[]): number {
    const productiveCategories = ['Development', 'Productivity', 'Design'];
    const neutralCategories = ['Browser', 'Communication'];
    const totalTime = apps.reduce((sum, app) => sum + app.duration, 0);

    if (totalTime === 0) return 0;

    const productiveTime = apps
      .filter(app => productiveCategories.includes(app.category))
      .reduce((sum, app) => sum + app.duration, 0);

    const neutralTime = apps
      .filter(app => neutralCategories.includes(app.category))
      .reduce((sum, app) => sum + app.duration, 0);

    // Productive time counts 100%, neutral time counts 50%
    const weightedProductiveTime = productiveTime + (neutralTime * 0.5);

    return Math.round((weightedProductiveTime / totalTime) * 100);
  }

  private getCategoryColor(category: string): string {
    const colors: { [key: string]: string } = {
      'Development': '#3b82f6',
      'Browser': '#8b5cf6',
      'Design': '#ec4899',
      'Communication': '#10b981',
      'Productivity': '#f59e0b',
      'Entertainment': '#ef4444',
      'System': '#6b7280',
      'Other': '#9ca3af',
    };

    return colors[category] || colors['Other'];
  }

  private formatDomainTitle(domain: string): string {
    // Remove www. and capitalize
    let title = domain.replace(/^www\./, '');

    // Extract main name before TLD
    const parts = title.split('.');
    if (parts.length > 0) {
      title = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
    }

    return title;
  }

  getTopApps(date: string, limit: number = 10): AppUsageSummary[] {
    const data = this.getTrackingDataForDate(date);
    return data.apps.slice(0, limit);
  }

  getTopWebsites(date: string, limit: number = 10): WebsiteUsageSummary[] {
    const data = this.getTrackingDataForDate(date);
    return data.websites.slice(0, limit);
  }

  getCategoryBreakdown(date: string) {
    const data = this.getTrackingDataForDate(date);
    const categories = new Map<string, number>();

    data.apps.forEach(app => {
      const current = categories.get(app.category) || 0;
      categories.set(app.category, current + app.duration);
    });

    return Array.from(categories.entries()).map(([category, duration]) => ({
      category,
      duration,
      percentage: data.totalTime > 0 ? Math.round((duration / data.totalTime) * 100) : 0,
      color: this.getCategoryColor(category),
    }));
  }
}
