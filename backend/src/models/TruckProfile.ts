import mongoose from 'mongoose';

export interface ITruckProfile {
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
  createdAt: Date;
  updatedAt: Date;
}

const truckProfileSchema = new mongoose.Schema<ITruckProfile>(
  {
    name: {
      type: String,
      required: true,
    },
    vehicleType: {
      type: String,
      enum: ['semi_truck', 'box_truck', 'straight_truck', 'pickup'],
      required: true,
    },
    dimensions: {
      length: { type: Number, required: true }, // meters
      width: { type: Number, required: true },
      height: { type: Number, required: true },
    },
    weight: {
      empty: { type: Number, required: true }, // kg
      maxGross: { type: Number, required: true },
      current: { type: Number, required: true },
    },
    cargo: {
      type: {
        type: String,
      },
      hazmat: { type: Boolean, default: false },
    },
    restrictions: {
      avoidTolls: { type: Boolean, default: false },
      avoidHighways: { type: Boolean, default: false },
      avoidHazmatRoutes: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

export const TruckProfile = mongoose.model<ITruckProfile>(
  'TruckProfile',
  truckProfileSchema
);
