export interface PeriodAnalytics {
  totalTime: number;
  averageDaily: number;
  mostProductiveDay: string;
  trend: number;
  focusTime: number;
  distractedTime: number;
  categories: CategoryData[];
}

export interface CategoryData {
  name: string;
  time: number;
  percentage: number;
}

export interface HeatmapDay {
  date: string;
  dayLabel: string;
  value: number;
}

export interface YearHeatmapDay {
  date: string;
  value: number;
}

export function generateAnalyticsData() {
  return {
    week: {
      totalTime: 2940, // 49 hours in minutes
      averageDaily: 420, // 7 hours
      mostProductiveDay: 'Wednesday',
      trend: 12,
      focusTime: 1800, // 30 hours
      distractedTime: 1140, // 19 hours
      categories: [
        { name: 'Development', time: 1320, percentage: 45 },
        { name: 'Design', time: 882, percentage: 30 },
        { name: 'Communication', time: 441, percentage: 15 },
        { name: 'Research', time: 297, percentage: 10 },
      ],
    },
    month: {
      totalTime: 12600, // 210 hours in minutes
      averageDaily: 420, // 7 hours
      mostProductiveDay: 'Tuesday',
      trend: -5,
      focusTime: 7560, // 126 hours
      distractedTime: 5040, // 84 hours
      categories: [
        { name: 'Development', time: 5670, percentage: 45 },
        { name: 'Design', time: 3780, percentage: 30 },
        { name: 'Communication', time: 1890, percentage: 15 },
        { name: 'Research', time: 1260, percentage: 10 },
      ],
    },
    year: {
      totalTime: 151200, // 2520 hours in minutes
      averageDaily: 414, // ~7 hours
      mostProductiveDay: 'Wednesday',
      trend: 8,
      focusTime: 90720, // 1512 hours
      distractedTime: 60480, // 1008 hours
      categories: [
        { name: 'Development', time: 68040, percentage: 45 },
        { name: 'Design', time: 45360, percentage: 30 },
        { name: 'Communication', time: 22680, percentage: 15 },
        { name: 'Research', time: 15120, percentage: 10 },
      ],
    },
  };
}

export function generateHeatmapData(period: 'week' | 'month' | 'year') {
  if (period === 'week') {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const data: HeatmapDay[] = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        dayLabel: days[(date.getDay() + 6) % 7],
        value: Math.floor(Math.random() * 120) + 240, // 4-6 hours
      });
    }
    
    return { data };
  }
  
  if (period === 'month') {
    const data: HeatmapDay[] = [];
    const today = new Date();
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        dayLabel: date.toLocaleDateString('en-US', { weekday: 'short' }),
        value: Math.floor(Math.random() * 120) + 240, // 4-6 hours
      });
    }
    
    return { data };
  }
  
  // Year view - 52 weeks, 7 days each
  const yearData: YearHeatmapDay[][] = [];
  const today = new Date();
  
  for (let week = 0; week < 52; week++) {
    const weekData: YearHeatmapDay[] = [];
    for (let day = 0; day < 7; day++) {
      const date = new Date(today);
      date.setDate(date.getDate() - ((51 - week) * 7 + (6 - day)));
      weekData.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        value: Math.floor(Math.random() * 120) + 180, // 3-5 hours
      });
    }
    yearData.push(weekData);
  }
  
  return { yearData };
}
