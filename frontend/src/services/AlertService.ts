import axios from 'axios';
import { Alert } from '../types/index.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export class AlertService {
  async getAlerts(limit: number = 50): Promise<Alert[]> {
    try {
      const response = await axios.get(`${API_URL}/api/alerts`, {
        params: { limit },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching alerts:', error);
      return [];
    }
  }

  async getAlertsByLocation(
    latitude: number,
    longitude: number,
    radiusKm: number = 5
  ): Promise<Alert[]> {
    try {
      const response = await axios.get(`${API_URL}/api/alerts/location`, {
        params: {
          lat: latitude,
          lng: longitude,
          radius: radiusKm,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching location alerts:', error);
      return [];
    }
  }

  async createAlert(alert: Partial<Alert>): Promise<Alert | null> {
    try {
      const response = await axios.post(`${API_URL}/api/alerts`, alert);
      return response.data;
    } catch (error) {
      console.error('Error creating alert:', error);
      return null;
    }
  }

  async deleteAlert(alertId: string): Promise<boolean> {
    try {
      await axios.delete(`${API_URL}/api/alerts/${alertId}`);
      return true;
    } catch (error) {
      console.error('Error deleting alert:', error);
      return false;
    }
  }

  async fetchIncidents(bbox: {
    minLng: number;
    minLat: number;
    maxLng: number;
    maxLat: number;
  }): Promise<Alert[]> {
    try {
      const response = await axios.post(
        `${API_URL}/api/alerts/fetch-incidents`,
        bbox
      );
      return response.data.alerts;
    } catch (error) {
      console.error('Error fetching incidents:', error);
      return [];
    }
  }
}

export const alertService = new AlertService();
