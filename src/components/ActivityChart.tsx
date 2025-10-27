import { motion } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { HourlyActivity } from './mockData';

interface ActivityChartProps {
  data: HourlyActivity[];
}

export function ActivityChart({ data }: ActivityChartProps) {
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-black border border-white/20 rounded-lg p-3">
          <p className="text-white/50 text-xs mb-1">{payload[0].payload.hour}</p>
          <p className="text-white text-sm">
            {payload[0].value} minutes
          </p>
          <p className="text-white/40 text-xs mt-1">
            {payload[0].payload.apps} apps active
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3 }}
      className="relative overflow-hidden rounded-lg border border-white/[0.08] bg-white/[0.02] p-6"
    >
      <div className="mb-6">
        <h2 className="text-lg text-white mb-1">
          Activity Timeline
        </h2>
        <p className="text-white/40 text-sm">Hourly breakdown of your productivity</p>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ffffff" stopOpacity={0.15}/>
              <stop offset="95%" stopColor="#ffffff" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
          <XAxis 
            dataKey="hour" 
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
          <Area 
            type="monotone" 
            dataKey="minutes" 
            stroke="#ffffff" 
            strokeWidth={1.5}
            fill="url(#colorMinutes)"
            animationDuration={1500}
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
