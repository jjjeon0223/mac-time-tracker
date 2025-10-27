import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface CategoryData {
  name: string;
  time: number;
  percentage: number;
}

interface CategoryBreakdownProps {
  data: CategoryData[];
  period: 'week' | 'month' | 'year';
}

export function CategoryBreakdown({ data, period }: CategoryBreakdownProps) {
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-black border border-white/20 rounded-lg p-3">
          <p className="text-white text-sm mb-1">{payload[0].payload.name}</p>
          <p className="text-white/60 text-xs">
            {formatDuration(payload[0].value)}
          </p>
          <p className="text-white/40 text-xs">
            {payload[0].payload.percentage}% of total
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Bar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-lg border border-white/[0.08] bg-white/[0.02] p-6"
      >
        <div className="mb-6">
          <h2 className="text-lg text-white mb-1">
            Category Distribution
          </h2>
          <p className="text-white/40 text-sm">Time spent by category</p>
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
            <XAxis 
              dataKey="name" 
              stroke="#ffffff20"
              tick={{ fill: '#ffffff40', fontSize: 11 }}
              tickLine={{ stroke: '#ffffff10' }}
            />
            <YAxis 
              stroke="#ffffff20"
              tick={{ fill: '#ffffff40', fontSize: 11 }}
              tickLine={{ stroke: '#ffffff10' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="time" 
              fill="#ffffff40"
              radius={[4, 4, 0, 0]}
              animationDuration={1000}
            />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* List View */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="relative overflow-hidden rounded-lg border border-white/[0.08] bg-white/[0.02] p-6"
      >
        <div className="mb-6">
          <h2 className="text-lg text-white mb-1">
            Top Categories
          </h2>
          <p className="text-white/40 text-sm">Sorted by time spent</p>
        </div>

        <div className="space-y-3">
          {data.map((category, index) => (
            <motion.div
              key={category.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              className="relative"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-md bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-xs text-white/60">
                    #{index + 1}
                  </div>
                  <div>
                    <h3 className="text-white text-sm">{category.name}</h3>
                    <p className="text-white/40 text-xs">{category.percentage}% of total</p>
                  </div>
                </div>
                <div className="text-white font-mono text-sm">
                  {formatDuration(category.time)}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="relative h-1 bg-white/[0.06] rounded-full overflow-hidden">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full bg-white/40"
                  initial={{ width: 0 }}
                  animate={{ width: `${category.percentage}%` }}
                  transition={{ duration: 1, delay: index * 0.1 }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
