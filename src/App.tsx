import { useState, useEffect } from 'react';
import { TimeTrackingDashboard } from './components/TimeTrackingDashboard';
import { AnalyticsPage } from './components/AnalyticsPage';
import { Toaster } from './components/ui/sonner';

export default function App() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'analytics'>('dashboard');

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white">
      {currentPage === 'dashboard' ? (
        <TimeTrackingDashboard 
          currentTime={currentTime} 
          onNavigate={() => setCurrentPage('analytics')}
        />
      ) : (
        <AnalyticsPage 
          currentTime={currentTime}
          onNavigate={() => setCurrentPage('dashboard')}
        />
      )}
      <Toaster />
    </div>
  );
}
