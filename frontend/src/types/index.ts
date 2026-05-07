export interface Alert {
  _id: string;
  type: 'incident' | 'congestion' | 'truck_restriction' | 'weather' | 'toll';
  severity: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  location: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  affectedRoute?: string;
  startTime: Date;
  endTime?: Date;
  metadata?: Record<string, any>;
  createdAt: Date;
  expiresAt: Date;
}

export interface TruckProfile {
  _id?: string;
  name: string;
  vehicleType: 'semi_truck' | 'box_truck' | 'straight_truck' | 'pickup';
  dimensions: {
    length: number;
    width: number;
    height: number;
  };
  weight: {
    empty: number;
    maxGross: number;
    current: number;
  };
  cargo?: {
    type: string;
    hazmat: boolean;
  };
  restrictions: {
    avoidTolls: boolean;
    avoidHighways: boolean;
    avoidHazmatRoutes: boolean;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Route {
  id: string;
  distance: number;
  duration: number;
  geometry: {
    type: string;
    coordinates: [number, number][];
  };
  legs: {
    distance: number;
    duration: number;
    steps: any[];
  }[];
  restrictions?: {
    warnings: string[];
    blockedSegments: number[];
  };
}

export interface LocationUpdate {
  latitude: number;
  longitude: number;
  timestamp: Date;
}

export interface Traffic {
  [key: string]: {
    speed: number;
    congestion: 'low' | 'moderate' | 'heavy' | 'severe';
  };
}
