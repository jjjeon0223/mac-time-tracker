import { motion } from 'motion/react';
import { Clock, Zap, TrendingUp, Grid3x3 } from 'lucide-react';
import { MockData } from './mockData';

interface StatsOverviewProps {
  data: MockData;
}

export function StatsOverview({ data }: StatsOverviewProps) {
  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const stats = [
    {
      title: 'Total Active Time',
      value: formatDuration(data.totalTime),
      subtitle: 'Today',
      icon: Clock,
    },
    {
      title: 'Active Applications',
      value: data.activeApps.toString(),
      subtitle: 'Running apps tracked',
      icon: Grid3x3,
    },
    {
      title: 'Productivity Score',
      value: `${data.productivity}%`,
      subtitle: 'Above average',
      icon: TrendingUp,
    },
    {
      title: 'Focus Sessions',
      value: '12',
      subtitle: 'Deep work periods',
      icon: Zap,
    }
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
            </div>
            
            <div className="space-y-1">
              <h3 className="text-2xl text-white">
                {stat.value}
              </h3>
              <p className="text-white/50 text-sm">{stat.title}</p>
              <p className="text-white/30 text-xs">{stat.subtitle}</p>
            </div>
          </div>

          {/* Subtle Border Animation */}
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
