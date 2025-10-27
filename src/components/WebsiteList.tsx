import { motion } from 'motion/react';
import { WebsiteUsage } from './mockData';
import { ExternalLink } from 'lucide-react';

interface WebsiteListProps {
  websites: WebsiteUsage[];
  title: string;
  showAll?: boolean;
}

export function WebsiteList({ websites, title, showAll = false }: WebsiteListProps) {
  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.5 }}
      className="relative overflow-hidden rounded-lg border border-white/[0.08] bg-white/[0.02] p-6"
    >
      <div className="mb-6">
        <h2 className="text-lg text-white mb-1">
          {title}
        </h2>
        <p className="text-white/40 text-sm">Browser activity tracking</p>
      </div>

      <div className="space-y-2">
        {websites.map((website, index) => {
          return (
            <motion.div
              key={website.url}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              className="group relative"
            >
              <div className="flex items-center gap-3 p-3 rounded-md bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.04] hover:border-white/[0.1] transition-all duration-200">
                {/* Favicon */}
                <div 
                  className="w-10 h-10 rounded-md flex items-center justify-center text-xl bg-white/[0.04] border border-white/[0.08]"
                >
                  {website.favicon}
                </div>

                {/* Website Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-white text-sm truncate">{website.title}</h3>
                        <ExternalLink className="w-3 h-3 text-white/30 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <p className="text-white/40 text-xs truncate">{website.url}</p>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-white font-mono text-sm">
                        {formatDuration(website.duration)}
                      </div>
                      <div className="text-white/30 text-xs">{website.visits} visits</div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="relative h-1 bg-white/[0.06] rounded-full overflow-hidden">
                    <motion.div
                      className="absolute inset-y-0 left-0 rounded-full bg-white/40"
                      initial={{ width: 0 }}
                      animate={{ width: `${website.percentage}%` }}
                      transition={{ duration: 1, delay: index * 0.1 }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
