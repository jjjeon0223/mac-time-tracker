import Database from 'better-sqlite3';
import path from 'path';
import { app } from 'electron';
import { AppActivity, WebsiteActivity, DailyStats } from './types';

export class TimeTrackerDatabase {
  private db: Database.Database;

  constructor() {
    const userDataPath = app.getPath('userData');
    const dbPath = path.join(userDataPath, 'timetracker.db');

    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');
    this.initDatabase();
  }

  private initDatabase() {
    // Create tables
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS app_activities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        bundle_id TEXT NOT NULL,
        category TEXT NOT NULL,
        timestamp INTEGER NOT NULL,
        duration INTEGER NOT NULL,
        date TEXT NOT NULL,
        icon TEXT
      );

      CREATE TABLE IF NOT EXISTS website_activities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        url TEXT NOT NULL,
        title TEXT NOT NULL,
        domain TEXT NOT NULL,
        timestamp INTEGER NOT NULL,
        duration INTEGER NOT NULL,
        date TEXT NOT NULL,
        favicon TEXT
      );

      CREATE TABLE IF NOT EXISTS daily_stats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT UNIQUE NOT NULL,
        total_time INTEGER NOT NULL,
        active_apps INTEGER NOT NULL,
        productivity INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_app_date ON app_activities(date);
      CREATE INDEX IF NOT EXISTS idx_app_name ON app_activities(name);
      CREATE INDEX IF NOT EXISTS idx_website_date ON website_activities(date);
      CREATE INDEX IF NOT EXISTS idx_website_domain ON website_activities(domain);
    `);
  }

  // App Activities
  insertAppActivity(activity: AppActivity) {
    const stmt = this.db.prepare(`
      INSERT INTO app_activities (name, bundle_id, category, timestamp, duration, date, icon)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    return stmt.run(
      activity.name,
      activity.bundleId,
      activity.category,
      activity.timestamp,
      activity.duration,
      activity.date,
      activity.icon || null
    );
  }

  getAppActivitiesByDate(date: string): AppActivity[] {
    const stmt = this.db.prepare(`
      SELECT * FROM app_activities
      WHERE date = ?
      ORDER BY timestamp DESC
    `);

    return stmt.all(date) as AppActivity[];
  }

  getAppActivitiesByDateRange(startDate: string, endDate: string): AppActivity[] {
    const stmt = this.db.prepare(`
      SELECT * FROM app_activities
      WHERE date >= ? AND date <= ?
      ORDER BY timestamp DESC
    `);

    return stmt.all(startDate, endDate) as AppActivity[];
  }

  getAppSummaryByDate(date: string) {
    const stmt = this.db.prepare(`
      SELECT
        name,
        category,
        SUM(duration) as total_duration,
        COUNT(*) as session_count,
        icon
      FROM app_activities
      WHERE date = ?
      GROUP BY name, category
      ORDER BY total_duration DESC
    `);

    return stmt.all(date);
  }

  // Website Activities
  insertWebsiteActivity(activity: WebsiteActivity) {
    const stmt = this.db.prepare(`
      INSERT INTO website_activities (url, title, domain, timestamp, duration, date, favicon)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    return stmt.run(
      activity.url,
      activity.title,
      activity.domain,
      activity.timestamp,
      activity.duration,
      activity.date,
      activity.favicon || null
    );
  }

  getWebsiteActivitiesByDate(date: string): WebsiteActivity[] {
    const stmt = this.db.prepare(`
      SELECT * FROM website_activities
      WHERE date = ?
      ORDER BY timestamp DESC
    `);

    return stmt.all(date) as WebsiteActivity[];
  }

  getWebsiteSummaryByDate(date: string) {
    const stmt = this.db.prepare(`
      SELECT
        domain,
        url,
        title,
        SUM(duration) as total_duration,
        COUNT(*) as visit_count,
        favicon
      FROM website_activities
      WHERE date = ?
      GROUP BY domain
      ORDER BY total_duration DESC
    `);

    return stmt.all(date);
  }

  // Hourly aggregation
  getHourlyActivityByDate(date: string) {
    const stmt = this.db.prepare(`
      SELECT
        strftime('%H:00', datetime(timestamp, 'unixepoch', 'localtime')) as hour,
        SUM(duration) / 60.0 as minutes,
        COUNT(DISTINCT name) as apps
      FROM app_activities
      WHERE date = ?
      GROUP BY hour
      ORDER BY hour
    `);

    return stmt.all(date);
  }

  // Daily Stats
  upsertDailyStats(stats: DailyStats) {
    const stmt = this.db.prepare(`
      INSERT INTO daily_stats (date, total_time, active_apps, productivity)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(date) DO UPDATE SET
        total_time = excluded.total_time,
        active_apps = excluded.active_apps,
        productivity = excluded.productivity
    `);

    return stmt.run(
      stats.date,
      stats.totalTime,
      stats.activeApps,
      stats.productivity
    );
  }

  getDailyStats(date: string): DailyStats | undefined {
    const stmt = this.db.prepare(`
      SELECT * FROM daily_stats WHERE date = ?
    `);

    return stmt.get(date) as DailyStats | undefined;
  }

  // Cleanup old data (optional - keep last 90 days)
  cleanupOldData(daysToKeep: number = 90) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    const cutoffDateStr = cutoffDate.toISOString().split('T')[0];

    this.db.exec(`
      DELETE FROM app_activities WHERE date < '${cutoffDateStr}';
      DELETE FROM website_activities WHERE date < '${cutoffDateStr}';
      DELETE FROM daily_stats WHERE date < '${cutoffDateStr}';
    `);
  }

  close() {
    this.db.close();
  }
}
