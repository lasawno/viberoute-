import axios from 'axios';
import { TruckProfile } from '../types/index.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export class TruckService {
  async getTrucks(): Promise<TruckProfile[]> {
    try {
      const response = await axios.get(`${API_URL}/api/trucks`);
      return response.data;
    } catch (error) {
      console.error('Error fetching trucks:', error);
      return [];
    }
  }

  async getTruck(id: string): Promise<TruckProfile | null> {
    try {
      const response = await axios.get(`${API_URL}/api/trucks/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching truck:', error);
      return null;
    }
  }

  async createTruck(truck: Partial<TruckProfile>): Promise<TruckProfile | null> {
    try {
      const response = await axios.post(`${API_URL}/api/trucks`, truck);
      return response.data;
    } catch (error) {
      console.error('Error creating truck:', error);
      return null;
    }
  }

  async updateTruck(
    id: string,
    truck: Partial<TruckProfile>
  ): Promise<TruckProfile | null> {
    try {
      const response = await axios.put(`${API_URL}/api/trucks/${id}`, truck);
      return response.data;
    } catch (error) {
      console.error('Error updating truck:', error);
      return null;
    }
  }

  async deleteTruck(id: string): Promise<boolean> {
    try {
      await axios.delete(`${API_URL}/api/trucks/${id}`);
      return true;
    } catch (error) {
      console.error('Error deleting truck:', error);
      return false;
    }
  }
}

export const truckService = new TruckService();
