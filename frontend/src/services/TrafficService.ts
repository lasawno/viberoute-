import axios from 'axios';
import { Route } from '../types/index.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export class TrafficService {
  async getDirections(
    start: [number, number],
    end: [number, number],
    profile: 'driving' | 'walking' | 'cycling' = 'driving'
  ): Promise<Route[]> {
    try {
      const response = await axios.post(`${API_URL}/api/traffic/directions`, {
        start,
        end,
        profile,
        alternatives: true,
      });
      return response.data.routes;
    } catch (error) {
      console.error('Error getting directions:', error);
      return [];
    }
  }

  async getTrafficSpeed(coordinates: [number, number][]): Promise<any> {
    try {
      const response = await axios.post(
        `${API_URL}/api/traffic/speed`,
        { coordinates }
      );
      return response.data;
    } catch (error) {
      console.error('Error getting traffic speed:', error);
      return {};
    }
  }

  async validateRoute(route: any, truckConstraints: any): Promise<any> {
    try {
      const response = await axios.post(`${API_URL}/api/traffic/validate-route`, {
        route,
        truckConstraints,
      });
      return response.data;
    } catch (error) {
      console.error('Error validating route:', error);
      return { valid: false, warnings: [] };
    }
  }
}

export const trafficService = new TrafficService();
