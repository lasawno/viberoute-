import axios from 'axios';

interface MapboxIncident {
  id: string;
  name: string;
  description: string;
  type: string;
  geometry: {
    type: string;
    coordinates: [number, number][];
  };
  properties?: Record<string, any>;
}

interface MapboxTrafficFlow {
  speed: number;
  congestion: 'low' | 'moderate' | 'heavy' | 'severe';
}

export class MapboxService {
  private accessToken: string;
  private baseUrl = 'https://api.mapbox.com';

  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  async getIncidents(
    bbox: [number, number, number, number]
  ): Promise<MapboxIncident[]> {
    try {
      const [minLng, minLat, maxLng, maxLat] = bbox;
      const response = await axios.get(
        `${this.baseUrl}/traffic/v1/incidents`,
        {
          params: {
            bbox: `${minLng},${minLat},${maxLng},${maxLat}`,
            access_token: this.accessToken,
          },
        }
      );

      return response.data.features || [];
    } catch (error) {
      console.error('Error fetching incidents from Mapbox:', error);
      return [];
    }
  }

  async getDirections(
    start: [number, number],
    end: [number, number],
    options?: {
      profile?: 'driving' | 'walking' | 'cycling';
      alternatives?: boolean;
      overview?: string;
    }
  ) {
    try {
      const profile = options?.profile || 'driving';
      const coords = `${start[0]},${start[1]};${end[0]},${end[1]}`;

      const response = await axios.get(
        `${this.baseUrl}/directions/v5/mapbox/${profile}/${coords}`,
        {
          params: {
            alternatives: options?.alternatives ?? true,
            overview: options?.overview ?? 'full',
            geometries: 'geojson',
            steps: true,
            access_token: this.accessToken,
          },
        }
      );

      return response.data.routes;
    } catch (error) {
      console.error('Error fetching directions from Mapbox:', error);
      return [];
    }
  }

  async getTrafficSpeed(
    coordinates: [number, number][]
  ): Promise<Record<string, MapboxTrafficFlow>> {
    try {
      const coordString = coordinates
        .map((coord) => `${coord[0]},${coord[1]}`)
        .join(';');

      const response = await axios.get(
        `${this.baseUrl}/matching/v5/mapbox/driving/${coordString}`,
        {
          params: {
            access_token: this.accessToken,
          },
        }
      );

      const trafficData: Record<string, MapboxTrafficFlow> = {};
      if (response.data.matchings) {
        response.data.matchings.forEach((match: any, index: number) => {
          const key = `segment_${index}`;
          const speed = match.distance / (match.duration / 3600); // km/h
          trafficData[key] = {
            speed,
            congestion: this.getCongestionLevel(speed),
          };
        });
      }

      return trafficData;
    } catch (error) {
      console.error('Error fetching traffic speed:', error);
      return {};
    }
  }

  private getCongestionLevel(
    speed: number
  ): 'low' | 'moderate' | 'heavy' | 'severe' {
    if (speed > 80) return 'low';
    if (speed > 50) return 'moderate';
    if (speed > 20) return 'heavy';
    return 'severe';
  }

  async validateRoute(
    route: any,
    truckConstraints: {
      maxHeight: number;
      maxWeight: number;
      hazmat: boolean;
    }
  ): Promise<{ valid: boolean; warnings: string[] }> {
    const warnings: string[] = [];

    // Check for known truck restrictions
    // This would connect to a database of bridge clearances, weight limits, etc.
    if (route.properties?.hasBridge && truckConstraints.maxHeight < 4) {
      warnings.push('Route contains low clearance bridges');
    }

    if (route.properties?.hasWeightRestriction && truckConstraints.maxWeight > 20000) {
      warnings.push('Route has weight restrictions');
    }

    if (route.properties?.hazmatProhibited && truckConstraints.hazmat) {
      warnings.push('Hazmat materials prohibited on this route');
    }

    return {
      valid: warnings.length === 0,
      warnings,
    };
  }
}

export function createMapboxService(): MapboxService {
  const token = process.env.MAPBOX_ACCESS_TOKEN;
  if (!token) {
    throw new Error('MAPBOX_ACCESS_TOKEN not found in environment variables');
  }
  return new MapboxService(token);
}
