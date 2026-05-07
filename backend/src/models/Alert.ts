import mongoose from 'mongoose';

export interface IAlert {
  _id?: string;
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

const alertSchema = new mongoose.Schema<IAlert>(
  {
    type: {
      type: String,
      enum: ['incident', 'congestion', 'truck_restriction', 'weather', 'toll'],
      required: true,
    },
    severity: {
      type: String,
      enum: ['critical', 'warning', 'info'],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    location: {
      latitude: { type: Number, required: true },
      longitude: { type: Number, required: true },
      address: String,
    },
    affectedRoute: String,
    startTime: {
      type: Date,
      required: true,
      default: Date.now,
    },
    endTime: Date,
    metadata: mongoose.Schema.Types.Mixed,
    createdAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours
      index: { expireAfterSeconds: 0 }, // TTL index
    },
  },
  { timestamps: true }
);

export const Alert = mongoose.model<IAlert>('Alert', alertSchema);
