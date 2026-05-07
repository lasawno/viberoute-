import { Alert, IAlert } from '../models/Alert.js';
import { MapboxService } from './MapboxService.js';
import NodeCache from 'node-cache';

interface LocationBBox {
  minLng: number;
  minLat: number;
  maxLng: number;
  maxLat: number;
}

export class AlertService {
  private mapboxService: MapboxService;
  private incidentCache: NodeCache;
  private updateInterval: NodeJS.Timeout | null = null;

  constructor(mapboxService: MapboxService) {
    this.mapboxService = mapboxService;
    this.incidentCache = new NodeCache({ stdTTL: 600 }); // 10 minutes
  }

  async fetchAndStoreIncidents(bbox: LocationBBox): Promise<IAlert[]> {
    try {
      const bboxArray: [number, number, number, number] = [
        bbox.minLng,
        bbox.minLat,
        bbox.maxLng,
        bbox.maxLat,
      ];

      const incidents = await this.mapboxService.getIncidents(bboxArray);
      const newAlerts: IAlert[] = [];

      for (const incident of incidents) {
        const incidentId = incident.id || `incident_${Date.now()}`;
        const cachedIncident = this.incidentCache.get(incidentId);

        // Only create alert for new incidents
        if (!cachedIncident) {
          const alert = await this.createAlertFromIncident(incident);
          newAlerts.push(alert);
          this.incidentCache.set(incidentId, true);
        }
      }

      return newAlerts;
    } catch (error) {
      console.error('Error fetching incidents:', error);
      return [];
    }
  }

  private async createAlertFromIncident(incident: any): Promise<IAlert> {
    const [lng, lat] = incident.geometry.coordinates[0] || [0, 0];

    const alertData: IAlert = {
      type: this.mapIncidentTypeToAlertType(incident.type),
      severity: this.mapIncidentSeverity(incident.description),
      title: incident.name,
      description: incident.description,
      location: {
        latitude: lat,
        longitude: lng,
        address: incident.properties?.address,
      },
      startTime: new Date(),
      expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours
      metadata: {
        mapboxId: incident.id,
        originalType: incident.type,
      },
      createdAt: new Date(),
    };

    return Alert.create(alertData);
  }

  private mapIncidentTypeToAlertType(
    incidentType: string
  ): 'incident' | 'congestion' | 'truck_restriction' | 'weather' | 'toll' {
    const typeMap: Record<string, any> = {
      accident: 'incident',
      construction: 'incident',
      closure: 'incident',
      congestion: 'congestion',
      disabled_vehicle: 'incident',
      hazard: 'incident',
      weather: 'weather',
      toll: 'toll',
    };
    return typeMap[incidentType] || 'incident';
  }

  private mapIncidentSeverity(
    description: string
  ): 'critical' | 'warning' | 'info' {
    const description_lower = description.toLowerCase();
    if (
      description_lower.includes('accident') ||
      description_lower.includes('closure') ||
      description_lower.includes('shutdown')
    ) {
      return 'critical';
    }
    if (
      description_lower.includes('construction') ||
      description_lower.includes('heavy')
    ) {
      return 'warning';
    }
    return 'info';
  }

  async getActiveAlerts(
    limit: number = 50
  ): Promise<IAlert[]> {
    try {
      return await Alert.find({
        expiresAt: { $gt: new Date() },
      })
        .sort({ startTime: -1 })
        .limit(limit);
    } catch (error) {
      console.error('Error fetching active alerts:', error);
      return [];
    }
  }

  async getAlertsByLocation(
    latitude: number,
    longitude: number,
    radiusKm: number = 5
  ): Promise<IAlert[]> {
    try {
      const radiusInRadians = radiusKm / 6371; // Earth's radius in km

      return await Alert.find({
        location: {
          $geoWithin: {
            $centerSphere: [[longitude, latitude], radiusInRadians],
          },
        },
        expiresAt: { $gt: new Date() },
      });
    } catch (error) {
      console.error('Error fetching alerts by location:', error);
      return [];
    }
  }

  async startPeriodicUpdates(
    bbox: LocationBBox,
    intervalMs: number = 30000
  ): Promise<void> {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }

    this.updateInterval = setInterval(async () => {
      try {
        await this.fetchAndStoreIncidents(bbox);
      } catch (error) {
        console.error('Error in periodic alert update:', error);
      }
    }, intervalMs);
  }

  stopPeriodicUpdates(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  async createCustomAlert(alert: Partial<IAlert>): Promise<IAlert> {
    return Alert.create({
      ...alert,
      expiresAt: alert.expiresAt || new Date(Date.now() + 2 * 60 * 60 * 1000),
      createdAt: new Date(),
    });
  }

  async deleteAlert(alertId: string): Promise<boolean> {
    try {
      const result = await Alert.deleteOne({ _id: alertId });
      return result.deletedCount > 0;
    } catch (error) {
      console.error('Error deleting alert:', error);
      return false;
    }
  }
}

export function createAlertService(
  mapboxService: MapboxService
): AlertService {
  return new AlertService(mapboxService);
}
