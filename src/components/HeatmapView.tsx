import { motion } from 'motion/react';
import { generateHeatmapData } from './analyticsData';

interface HeatmapViewProps {
  period: 'week' | 'month' | 'year';
}

export function HeatmapView({ period }: HeatmapViewProps) {
  const heatmapData = generateHeatmapData(period);

  const getIntensityColor = (value: number) => {
    if (value === 0) return 'bg-white/[0.02]';
    if (value < 30) return 'bg-white/[0.1]';
    if (value < 60) return 'bg-white/[0.2]';
    if (value < 90) return 'bg-white/[0.3]';
    return 'bg-white/[0.4]';
  };

  const formatTooltip = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  return (
    <div className="relative overflow-hidden rounded-lg border border-white/[0.08] bg-white/[0.02] p-6">
      <div className="mb-6">
        <h2 className="text-lg text-white mb-1">
          Activity Heatmap
        </h2>
        <p className="text-white/40 text-sm">
          {period === 'week' ? 'Last 7 days' : period === 'month' ? 'Last 30 days' : 'Last 52 weeks'}
        </p>
      </div>

      {period === 'year' ? (
        // Year view - weeks grid
        <div className="space-y-6">
          <div className="flex gap-1 text-xs text-white/30 mb-2">
            <div className="w-8"></div>
            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month) => (
              <div key={month} className="flex-1 text-center">{month}</div>
            ))}
          </div>
          <div className="flex gap-1">
            <div className="flex flex-col gap-1 text-xs text-white/30 justify-around py-1">
              <div>Mon</div>
              <div>Wed</div>
              <div>Fri</div>
            </div>
            <div className="flex-1 grid grid-cols-52 gap-1">
              {heatmapData.yearData?.map((week, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-1">
                  {week.map((day, dayIndex) => (
                    <motion.div
                      key={`${weekIndex}-${dayIndex}`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, delay: (weekIndex * 7 + dayIndex) * 0.002 }}
                      whileHover={{ scale: 1.2 }}
                      className={`w-full aspect-square rounded-sm ${getIntensityColor(day.value)} border border-white/[0.05] cursor-pointer relative group`}
                      title={`${day.date}: ${formatTooltip(day.value)}`}
                    >
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black border border-white/20 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                        {day.date}: {formatTooltip(day.value)}
                      </div>
                    </motion.div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        // Week/Month view - days grid
        <div className="space-y-4">
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${period === 'week' ? 7 : 30}, minmax(0, 1fr))` }}>
            {heatmapData.data?.map((day, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.03 }}
                className="relative group"
              >
                <div className="text-center mb-2">
                  <div className="text-xs text-white/30 mb-1">{day.dayLabel}</div>
                  <div className="text-xs text-white/50">{day.date}</div>
                </div>
                <div 
                  className={`aspect-square rounded-md ${getIntensityColor(day.value)} border border-white/[0.08] cursor-pointer hover:border-white/[0.2] transition-all relative`}
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs text-white/60">{formatTooltip(day.value)}</span>
                  </div>
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-black border border-white/20 rounded-md text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    <div className="text-white/50 mb-0.5">{day.dayLabel}, {day.date}</div>
                    <div className="text-white">{formatTooltip(day.value)} active</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-3 mt-6 pt-6 border-t border-white/[0.08]">
        <span className="text-xs text-white/40">Less</span>
        <div className="flex gap-1">
          {[0, 1, 2, 3, 4].map((level) => (
            <div
              key={level}
              className={`w-4 h-4 rounded-sm ${getIntensityColor(level * 25)} border border-white/[0.05]`}
            />
          ))}
        </div>
        <span className="text-xs text-white/40">More</span>
      </div>
    </div>
  );
}
