import { useState } from 'react';
import { StatsOverview } from './StatsOverview';
import { ActivityChart } from './ActivityChart';
import { AppUsageList } from './AppUsageList';
import { WebsiteList } from './WebsiteList';
import { Clock, Calendar, TrendingUp, Activity, BarChart3, Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { motion } from 'motion/react';
import { useTracking } from '../hooks/useTracking';

interface TimeTrackingDashboardProps {
  currentTime: Date;
  onNavigate: () => void;
}

export function TimeTrackingDashboard({ currentTime, onNavigate }: TimeTrackingDashboardProps) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const { data: trackingData, loading, error, isElectron } = useTracking(selectedDate);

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
          className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-white/[0.02] rounded-full blur-3xl"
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
            <div className="flex items-center gap-8">
              <div>
                <h1 className="text-3xl mb-2 text-white">
                  TimeFlow
                </h1>
                <p className="text-white/40 text-sm">Intelligent time tracking for macOS</p>
              </div>
              <button
                onClick={onNavigate}
                className="flex items-center gap-2 px-4 py-2 rounded-md bg-white/[0.04] border border-white/[0.08] text-white/60 hover:bg-white/[0.08] hover:text-white transition-all duration-200 text-sm"
              >
                <BarChart3 className="w-4 h-4" />
                Analytics
              </button>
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

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-white/40" />
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-white/[0.02] border border-white/[0.08] rounded-lg p-6 text-center">
            <p className="text-white/60">Error loading tracking data</p>
            <p className="text-white/40 text-sm mt-2">Using sample data for demonstration</p>
          </div>
        )}

        {/* Data Display */}
        {trackingData && !loading && (
          <>
            {/* Mode Indicator */}
            {!isElectron && (
              <div className="mb-4 bg-white/[0.02] border border-white/[0.08] rounded-lg p-3 text-center">
                <p className="text-white/40 text-sm">
                  Running in browser mode with sample data. Run as Electron app for real tracking.
                </p>
              </div>
            )}

            {/* Stats Overview */}
            <StatsOverview data={trackingData} />

            {/* Main Content Tabs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Tabs defaultValue="overview" className="mt-8">
                <TabsList className="bg-white/[0.02] border border-white/[0.08] mb-8">
                  <TabsTrigger value="overview" className="data-[state=active]:bg-white/[0.08]">
                    <Activity className="w-4 h-4 mr-2" />
                    Overview
                  </TabsTrigger>
                  <TabsTrigger value="apps" className="data-[state=active]:bg-white/[0.08]">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Applications
                  </TabsTrigger>
                  <TabsTrigger value="websites" className="data-[state=active]:bg-white/[0.08]">
                    <Calendar className="w-4 h-4 mr-2" />
                    Websites
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                  <ActivityChart data={trackingData.hourlyActivity} />
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <AppUsageList apps={trackingData.apps.slice(0, 5)} title="Top Applications" />
                    <WebsiteList websites={trackingData.websites.slice(0, 5)} title="Top Websites" />
                  </div>
                </TabsContent>

                <TabsContent value="apps">
                  <AppUsageList apps={trackingData.apps} title="All Applications" showAll />
                </TabsContent>

                <TabsContent value="websites">
                  <WebsiteList websites={trackingData.websites} title="All Websites" showAll />
                </TabsContent>
              </Tabs>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}
