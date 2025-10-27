import { motion } from 'motion/react';
import { Clock, Target, TrendingUp, TrendingDown, Zap } from 'lucide-react';

interface PeriodData {
  totalTime: number;
  averageDaily: number;
  mostProductiveDay: string;
  trend: number;
  focusTime: number;
  distractedTime: number;
}

interface PeriodStatsProps {
  data: PeriodData & { categories: any };
  period: 'week' | 'month' | 'year';
}

export function PeriodStats({ data, period }: PeriodStatsProps) {
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const stats = [
    {
      title: 'Total Active Time',
      value: formatDuration(data.totalTime),
      subtitle: `This ${period}`,
      icon: Clock,
      change: null,
    },
    {
      title: 'Daily Average',
      value: formatDuration(data.averageDaily),
      subtitle: 'Per day',
      icon: Target,
      change: data.trend,
    },
    {
      title: 'Focus Time',
      value: formatDuration(data.focusTime),
      subtitle: 'Deep work sessions',
      icon: Zap,
      change: null,
    },
    {
      title: 'Most Productive',
      value: data.mostProductiveDay,
      subtitle: 'Best day',
      icon: TrendingUp,
      change: null,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          className="relative group overflow-hidden rounded-lg border border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-300"
        >
          <div className="relative p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="p-2 rounded-md bg-white/[0.04] border border-white/[0.08]">
                <stat.icon className="w-4 h-4 text-white/60" />
              </div>
              {stat.change !== null && (
                <div className={`flex items-center gap-1 text-xs ${
                  stat.change >= 0 ? 'text-white/60' : 'text-white/40'
                }`}>
                  {stat.change >= 0 ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  <span>{Math.abs(stat.change)}%</span>
                </div>
              )}
            </div>
            
            <div className="space-y-1">
              <h3 className="text-2xl text-white">
                {stat.value}
              </h3>
              <p className="text-white/50 text-sm">{stat.title}</p>
              <p className="text-white/30 text-xs">{stat.subtitle}</p>
            </div>
          </div>

          <motion.div
            className="absolute bottom-0 left-0 right-0 h-px bg-white/20"
            initial={{ scaleX: 0 }}
            whileHover={{ scaleX: 1 }}
            transition={{ duration: 0.4 }}
          />
        </motion.div>
      ))}
    </div>
  );
}
