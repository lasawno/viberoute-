import { Server, Socket } from 'socket.io';
import { AlertService } from '../services/AlertService.js';
import { MapboxService } from '../services/MapboxService.js';
import { TruckRestrictionService } from '../services/TruckRestrictionService.js';

interface UserLocation {
  latitude: number;
  longitude: number;
  socketId: string;
}

export class SocketHandler {
  private io: Server;
  private alertService: AlertService;
  private mapboxService: MapboxService;
  private truckRestrictionService: TruckRestrictionService;
  private activeLocations: Map<string, UserLocation> = new Map();

  constructor(
    io: Server,
    alertService: AlertService,
    mapboxService: MapboxService,
    truckRestrictionService: TruckRestrictionService
  ) {
    this.io = io;
    this.alertService = alertService;
    this.mapboxService = mapboxService;
    this.truckRestrictionService = truckRestrictionService;
  }

  registerHandlers() {
    this.io.on('connection', (socket: Socket) => {
      console.log(`Client connected: ${socket.id}`);

      socket.on('subscribe_location', async (data) => {
        this.handleSubscribeLocation(socket, data);
      });

      socket.on('update_location', async (data) => {
        this.handleUpdateLocation(socket, data);
      });

      socket.on('request_alerts', async (data) => {
        this.handleRequestAlerts(socket, data);
      });

      socket.on('request_route', async (data) => {
        this.handleRequestRoute(socket, data);
      });

      socket.on('disconnect', () => {
        this.handleDisconnect(socket);
      });
    });
  }

  private async handleSubscribeLocation(
    socket: Socket,
    data: { latitude: number; longitude: number; radiusKm?: number }
  ) {
    try {
      const room = `location_${Math.round(data.latitude)}_${Math.round(data.longitude)}`;
      socket.join(room);

      // Send existing alerts in this area
      const alerts = await this.alertService.getAlertsByLocation(
        data.latitude,
        data.longitude,
        data.radiusKm || 10
      );

      socket.emit('active_alerts', alerts);
      console.log(`Client ${socket.id} subscribed to ${room}`);
    } catch (error) {
      console.error('Error subscribing to location:', error);
      socket.emit('error', { message: 'Failed to subscribe to location' });
    }
  }

  private async handleUpdateLocation(
    socket: Socket,
    data: { latitude: number; longitude: number }
  ) {
    try {
      this.activeLocations.set(socket.id, {
        latitude: data.latitude,
        longitude: data.longitude,
        socketId: socket.id,
      });

      // Broadcast location update to clients interested in this area
      const room = `location_${Math.round(data.latitude)}_${Math.round(data.longitude)}`;
      this.io.to(room).emit('location_update', {
        socketId: socket.id,
        location: data,
      });
    } catch (error) {
      console.error('Error updating location:', error);
    }
  }

  private async handleRequestAlerts(
    socket: Socket,
    data: { latitude: number; longitude: number; radiusKm?: number }
  ) {
    try {
      const alerts = await this.alertService.getAlertsByLocation(
        data.latitude,
        data.longitude,
        data.radiusKm || 5
      );

      socket.emit('alerts_response', { alerts });
    } catch (error) {
      console.error('Error fetching alerts:', error);
      socket.emit('error', { message: 'Failed to fetch alerts' });
    }
  }

  private async handleRequestRoute(
    socket: Socket,
    data: {
      start: [number, number];
      end: [number, number];
      truckProfile?: any;
    }
  ) {
    try {
      const routes = await this.mapboxService.getDirections(
        data.start,
        data.end
      );

      const routesWithValidation = routes.map((route: any) => {
        const routeCoordinates: [number, number][] = route.geometry.coordinates;
        const restrictions = data.truckProfile
          ? this.truckRestrictionService.checkRouteForRestrictions(
              routeCoordinates,
              {
                maxHeight: data.truckProfile.dimensions?.height || 4,
                maxWeight: data.truckProfile.weight?.maxGross || 36000,
                maxAxleWeight: 9000,
                allowHazmat: !data.truckProfile.restrictions?.avoidHazmatRoutes,
              }
            )
          : { warnings: [], blockedSegments: [] };

        return {
          ...route,
          restrictions,
        };
      });

      socket.emit('route_response', { routes: routesWithValidation });
    } catch (error) {
      console.error('Error getting route:', error);
      socket.emit('error', { message: 'Failed to get route' });
    }
  }

  private handleDisconnect(socket: Socket) {
    this.activeLocations.delete(socket.id);
    console.log(`Client disconnected: ${socket.id}`);
  }

  broadcastAlert(alert: any) {
    this.io.emit('alert_received', alert);
  }

  broadcastLocationAlert(
    latitude: number,
    longitude: number,
    alert: any,
    radiusKm: number = 10
  ) {
    const room = `location_${Math.round(latitude)}_${Math.round(longitude)}`;
    this.io.to(room).emit('alert_received', alert);
  }
}

export function setupSocketHandlers(
  io: Server,
  alertService: AlertService,
  mapboxService: MapboxService,
  truckRestrictionService: TruckRestrictionService
): SocketHandler {
  const handler = new SocketHandler(
    io,
    alertService,
    mapboxService,
    truckRestrictionService
  );
  handler.registerHandlers();
  return handler;
}
