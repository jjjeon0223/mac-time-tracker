import { useState } from 'react';
import { motion } from 'motion/react';
import { Clock, ArrowLeft, TrendingUp, TrendingDown } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { HeatmapView } from './HeatmapView';
import { PeriodStats } from './PeriodStats';
import { CategoryBreakdown } from './CategoryBreakdown';
import { generateAnalyticsData } from './analyticsData';

interface AnalyticsPageProps {
  currentTime: Date;
  onNavigate: () => void;
}

export function AnalyticsPage({ currentTime, onNavigate }: AnalyticsPageProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('week');
  const analyticsData = generateAnalyticsData();

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit',
      hour12: false 
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Subtle Background Effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-white/[0.02] rounded-full blur-3xl"
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <motion.header 
          className="mb-12"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-start justify-between mb-8">
            <div>
              <button
                onClick={onNavigate}
                className="flex items-center gap-2 text-white/40 hover:text-white transition-colors mb-4 group"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span className="text-sm">Back to Dashboard</span>
              </button>
              <h1 className="text-3xl mb-2 text-white">
                Analytics
              </h1>
              <p className="text-white/40 text-sm">Detailed insights into your productivity</p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="w-4 h-4 text-white/40" />
                <div className="text-2xl font-mono tracking-tight text-white">
                  {formatTime(currentTime)}
                </div>
              </div>
              <div className="text-white/40 text-sm">{formatDate(currentTime)}</div>
            </div>
          </div>
        </motion.header>

        {/* Period Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex gap-2">
            {(['week', 'month', 'year'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`px-4 py-2 rounded-md text-sm transition-all duration-200 ${
                  selectedPeriod === period
                    ? 'bg-white/[0.08] text-white border border-white/[0.1]'
                    : 'bg-white/[0.02] text-white/40 border border-white/[0.06] hover:bg-white/[0.04] hover:text-white/60'
                }`}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Period Overview Stats */}
        <PeriodStats 
          data={analyticsData[selectedPeriod]} 
          period={selectedPeriod}
        />

        {/* Heatmap */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-6"
        >
          <HeatmapView period={selectedPeriod} />
        </motion.div>

        {/* Category Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-6"
        >
          <CategoryBreakdown 
            data={analyticsData[selectedPeriod].categories}
            period={selectedPeriod}
          />
        </motion.div>
      </div>
    </div>
  );
}
