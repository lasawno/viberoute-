interface TruckConstraints {
  maxHeight: number; // meters
  maxWeight: number; // kg
  maxAxleWeight: number; // kg
  allowHazmat: boolean;
}

interface RestrictionPoint {
  id: string;
  latitude: number;
  longitude: number;
  type: 'bridge' | 'toll' | 'weigh_station' | 'hazmat_restricted';
  name: string;
  clearanceHeight?: number;
  weightLimit?: number;
  hazmatRestricted?: boolean;
}

export class TruckRestrictionService {
  private restrictions: RestrictionPoint[] = [
    {
      id: 'bridge_001',
      latitude: 32.7157,
      longitude: -97.3331,
      type: 'bridge',
      name: 'I-30 Low Clearance Bridge',
      clearanceHeight: 3.8,
    },
    {
      id: 'bridge_002',
      latitude: 32.7267,
      longitude: -97.3208,
      type: 'bridge',
      name: 'I-35 Bridge',
      clearanceHeight: 4.2,
    },
    {
      id: 'weigh_001',
      latitude: 32.8,
      longitude: -97.2,
      type: 'weigh_station',
      name: 'TX Weigh Station - I-35',
    },
  ];

  checkRouteForRestrictions(
    routeCoordinates: [number, number][],
    truckConstraints: TruckConstraints
  ): {
    warnings: string[];
    blockedSegments: number[];
  } {
    const warnings: string[] = [];
    const blockedSegments: number[] = [];

    for (let i = 0; i < routeCoordinates.length; i++) {
      const [lng, lat] = routeCoordinates[i];

      for (const restriction of this.restrictions) {
        const distance = this.calculateDistance(
          lat,
          lng,
          restriction.latitude,
          restriction.longitude
        );

        if (distance < 1) {
          // Within 1 km
          const warning = this.evaluateRestriction(
            restriction,
            truckConstraints,
            distance
          );
          if (warning) {
            warnings.push(warning);
            if (warning.includes('BLOCKED')) {
              blockedSegments.push(i);
            }
          }
        }
      }
    }

    return { warnings, blockedSegments };
  }

  private evaluateRestriction(
    restriction: RestrictionPoint,
    constraints: TruckConstraints,
    distance: number
  ): string | null {
    if (restriction.type === 'bridge' && restriction.clearanceHeight) {
      if (constraints.maxHeight > restriction.clearanceHeight) {
        return `BLOCKED: Bridge clearance ${restriction.clearanceHeight}m < truck height ${constraints.maxHeight}m`;
      }
      if (constraints.maxHeight > restriction.clearanceHeight - 0.2) {
        return `⚠️ WARNING: Low clearance bridge (${restriction.clearanceHeight}m) - ${restriction.name}`;
      }
    }

    if (
      restriction.type === 'hazmat_restricted' &&
      constraints.allowHazmat &&
      restriction.hazmatRestricted
    ) {
      return `BLOCKED: Hazmat materials prohibited in this area`;
    }

    return null;
  }

  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  getRestrictionPoints(): RestrictionPoint[] {
    return this.restrictions;
  }

  addRestriction(restriction: RestrictionPoint): void {
    this.restrictions.push(restriction);
  }
}

export function createTruckRestrictionService(): TruckRestrictionService {
  return new TruckRestrictionService();
}
