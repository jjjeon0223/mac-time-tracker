import { useState, useEffect, useCallback } from 'react';
import { TrackingData } from '../types/tracking';
import { generateMockData } from '../components/mockData';

// Check if running in Electron
const isElectron = typeof window !== 'undefined' && window.electronAPI;

export function useTracking(date: Date) {
  const [data, setData] = useState<TrackingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const dateString = date.toISOString().split('T')[0];

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      if (isElectron) {
        // Get data from Electron backend
        const trackingData = await window.electronAPI.getTrackingData(dateString);
        setData(trackingData);
      } else {
        // Fallback to mock data for development in browser
        console.log('Running in browser mode, using mock data');
        const mockData = generateMockData();
        setData({
          apps: mockData.apps,
          websites: mockData.websites,
          hourlyActivity: mockData.hourlyActivity,
          totalTime: mockData.totalTime,
          activeApps: mockData.activeApps,
          productivity: mockData.productivity,
        });
      }
    } catch (err) {
      console.error('Error fetching tracking data:', err);
      setError(err as Error);

      // Fallback to mock data on error
      const mockData = generateMockData();
      setData({
        apps: mockData.apps,
        websites: mockData.websites,
        hourlyActivity: mockData.hourlyActivity,
        totalTime: mockData.totalTime,
        activeApps: mockData.activeApps,
        productivity: mockData.productivity,
      });
    } finally {
      setLoading(false);
    }
  }, [dateString]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Listen for real-time updates when in Electron
  useEffect(() => {
    if (!isElectron) return;

    const handleUpdate = (updatedData: TrackingData) => {
      setData(updatedData);
    };

    window.electronAPI.onTrackingUpdate(handleUpdate);

    return () => {
      window.electronAPI.removeTrackingUpdateListener();
    };
  }, []);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch,
    isElectron,
  };
}

export function useCurrentActivity() {
  const [currentActivity, setCurrentActivity] = useState<{
    app: string | null;
    url: string | null;
  }>({ app: null, url: null });

  useEffect(() => {
    if (!isElectron) return;

    const fetchCurrentActivity = async () => {
      try {
        const activity = await window.electronAPI.getCurrentActivity();
        setCurrentActivity(activity);
      } catch (err) {
        console.error('Error fetching current activity:', err);
      }
    };

    // Fetch immediately
    fetchCurrentActivity();

    // Then update every 5 seconds
    const interval = setInterval(fetchCurrentActivity, 5000);

    return () => clearInterval(interval);
  }, []);

  return currentActivity;
}

export function useTrackingControl() {
  const startTracking = useCallback(async () => {
    if (isElectron) {
      await window.electronAPI.startTracking();
    }
  }, []);

  const stopTracking = useCallback(async () => {
    if (isElectron) {
      await window.electronAPI.stopTracking();
    }
  }, []);

  return {
    startTracking,
    stopTracking,
    isElectron,
  };
}
