import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

const NOTIFICATIONS_KEY = 'speedtest-notifications-enabled';

export function useNotifications() {
  const [isEnabled, setIsEnabled] = useState(() => {
    return localStorage.getItem(NOTIFICATIONS_KEY) === 'true';
  });
  const [permission, setPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      toast.error('Notifications not supported', {
        description: 'Your browser does not support notifications'
      });
      return false;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      
      if (result === 'granted') {
        setIsEnabled(true);
        localStorage.setItem(NOTIFICATIONS_KEY, 'true');
        toast.success('Notifications enabled');
        return true;
      } else {
        toast.error('Notification permission denied');
        return false;
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }, []);

  const toggleNotifications = useCallback(async () => {
    if (isEnabled) {
      setIsEnabled(false);
      localStorage.setItem(NOTIFICATIONS_KEY, 'false');
      toast.success('Notifications disabled');
    } else {
      if (permission === 'granted') {
        setIsEnabled(true);
        localStorage.setItem(NOTIFICATIONS_KEY, 'true');
        toast.success('Notifications enabled');
      } else {
        await requestPermission();
      }
    }
  }, [isEnabled, permission, requestPermission]);

  const sendNotification = useCallback((title: string, options?: NotificationOptions) => {
    if (!isEnabled || permission !== 'granted') return;

    try {
      new Notification(title, {
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        ...options
      });
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }, [isEnabled, permission]);

  const notifyTestComplete = useCallback((download: number, upload: number, ping: number) => {
    sendNotification('Speed Test Complete', {
      body: `↓ ${download} Mbps | ↑ ${upload} Mbps | ${ping}ms ping`,
      tag: 'speedtest-complete'
    });
  }, [sendNotification]);

  const notifyScheduledTest = useCallback(() => {
    sendNotification('Scheduled Test Starting', {
      body: 'Your scheduled speed test is now running',
      tag: 'speedtest-scheduled'
    });
  }, [sendNotification]);

  const notifyLowSpeed = useCallback((download: number, threshold: number) => {
    if (download < threshold) {
      sendNotification('Low Speed Detected', {
        body: `Your download speed (${download} Mbps) is below ${threshold} Mbps`,
        tag: 'speedtest-low-speed'
      });
    }
  }, [sendNotification]);

  return {
    isEnabled,
    permission,
    toggleNotifications,
    requestPermission,
    notifyTestComplete,
    notifyScheduledTest,
    notifyLowSpeed
  };
}
