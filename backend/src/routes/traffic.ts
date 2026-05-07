import express from 'express';
import { MapboxService } from '../services/MapboxService.js';

const router = express.Router();

let mapboxService: MapboxService;

export function initializeTrafficRoutes(service: MapboxService) {
  mapboxService = service;
}

router.post('/directions', async (req, res) => {
  try {
    const { start, end, profile, alternatives } = req.body;

    if (!start || !end) {
      return res.status(400).json({
        error: 'start and end coordinates are required',
      });
    }

    const routes = await mapboxService.getDirections(
      start,
      end,
      {
        profile: profile || 'driving',
        alternatives: alternatives !== false,
        overview: 'full',
      }
    );

    res.json({ routes });
  } catch (error) {
    console.error('Error getting directions:', error);
    res.status(500).json({ error: 'Failed to get directions' });
  }
});

router.post('/speed', async (req, res) => {
  try {
    const { coordinates } = req.body;

    if (!coordinates || !Array.isArray(coordinates)) {
      return res.status(400).json({
        error: 'coordinates array is required',
      });
    }

    const trafficData = await mapboxService.getTrafficSpeed(coordinates);
    res.json(trafficData);
  } catch (error) {
    console.error('Error getting traffic speed:', error);
    res.status(500).json({ error: 'Failed to get traffic speed' });
  }
});

router.post('/validate-route', async (req, res) => {
  try {
    const { route, truckConstraints } = req.body;

    if (!route) {
      return res.status(400).json({ error: 'route is required' });
    }

    const validation = await mapboxService.validateRoute(
      route,
      truckConstraints || {}
    );

    res.json(validation);
  } catch (error) {
    console.error('Error validating route:', error);
    res.status(500).json({ error: 'Failed to validate route' });
  }
});

export default router;
