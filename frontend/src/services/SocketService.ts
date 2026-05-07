import { io, Socket } from 'socket.io-client';
import { Alert, Route } from '../types/index.js';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001';

interface SocketCallbacks {
  onAlertReceived?: (alert: Alert) => void;
  onAlertsResponse?: (alerts: Alert[]) => void;
  onRouteResponse?: (routes: Route[]) => void;
  onLocationUpdate?: (data: any) => void;
  onError?: (error: any) => void;
}

export class SocketService {
  private socket: Socket | null = null;
  private callbacks: SocketCallbacks = {};

  connect(callbacks: SocketCallbacks = {}): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.callbacks = callbacks;
        this.socket = io(SOCKET_URL, {
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: 5,
        });

        this.socket.on('connect', () => {
          console.log('Socket connected');
          this.setupListeners();
          resolve();
        });

        this.socket.on('connect_error', (error) => {
          console.error('Socket connection error:', error);
          reject(error);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  private setupListeners() {
    if (!this.socket) return;

    this.socket.on('alert_received', (alert: Alert) => {
      if (this.callbacks.onAlertReceived) {
        this.callbacks.onAlertReceived(alert);
      }
    });

    this.socket.on('alerts_response', (data: { alerts: Alert[] }) => {
      if (this.callbacks.onAlertsResponse) {
        this.callbacks.onAlertsResponse(data.alerts);
      }
    });

    this.socket.on('active_alerts', (alerts: Alert[]) => {
      if (this.callbacks.onAlertsResponse) {
        this.callbacks.onAlertsResponse(alerts);
      }
    });

    this.socket.on('route_response', (data: { routes: Route[] }) => {
      if (this.callbacks.onRouteResponse) {
        this.callbacks.onRouteResponse(data.routes);
      }
    });

    this.socket.on('location_update', (data: any) => {
      if (this.callbacks.onLocationUpdate) {
        this.callbacks.onLocationUpdate(data);
      }
    });

    this.socket.on('error', (error: any) => {
      if (this.callbacks.onError) {
        this.callbacks.onError(error);
      }
    });
  }

  subscribeToLocation(latitude: number, longitude: number, radiusKm: number = 10) {
    if (!this.socket) return;
    this.socket.emit('subscribe_location', {
      latitude,
      longitude,
      radiusKm,
    });
  }

  updateLocation(latitude: number, longitude: number) {
    if (!this.socket) return;
    this.socket.emit('update_location', {
      latitude,
      longitude,
    });
  }

  requestAlerts(latitude: number, longitude: number, radiusKm: number = 5) {
    if (!this.socket) return;
    this.socket.emit('request_alerts', {
      latitude,
      longitude,
      radiusKm,
    });
  }

  requestRoute(
    start: [number, number],
    end: [number, number],
    truckProfile?: any
  ) {
    if (!this.socket) return;
    this.socket.emit('request_route', {
      start,
      end,
      truckProfile,
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export const socketService = new SocketService();
