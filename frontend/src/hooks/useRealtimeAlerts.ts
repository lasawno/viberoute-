import { useEffect } from 'react';
import { socketService } from '../services/SocketService.js';
import { useAlertStore } from '../store/alertStore.js';
import { Alert } from '../types/index.js';

export function useRealtimeAlerts(
  latitude: number | null,
  longitude: number | null,
  radiusKm: number = 5
) {
  const { addAlert, setAlerts } = useAlertStore();

  useEffect(() => {
    if (!latitude || !longitude) return;

    const callbacks = {
      onAlertReceived: (alert: Alert) => {
        addAlert(alert);
      },
      onAlertsResponse: (alerts: Alert[]) => {
        setAlerts(alerts);
      },
    };

    socketService.connect(callbacks).catch((error) => {
      console.error('Failed to connect to socket:', error);
    });

    socketService.subscribeToLocation(latitude, longitude, radiusKm);

    return () => {
      // Note: We don't disconnect here to maintain connection for other components
    };
  }, [latitude, longitude, radiusKm, addAlert, setAlerts]);
}

export function useUpdateLocation(latitude: number | null, longitude: number | null) {
  useEffect(() => {
    if (!latitude || !longitude) return;

    const interval = setInterval(() => {
      socketService.updateLocation(latitude, longitude);
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [latitude, longitude]);
}
