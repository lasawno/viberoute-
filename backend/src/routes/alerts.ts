import express from 'express';
import { Alert } from '../models/Alert.js';
import { AlertService } from '../services/AlertService.js';
import { MapboxService } from '../services/MapboxService.js';

const router = express.Router();

let alertService: AlertService;

export function initializeAlertRoutes(service: AlertService) {
  alertService = service;
}

router.get('/', async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
    const alerts = await alertService.getActiveAlerts(limit);
    res.json(alerts);
  } catch (error) {
    console.error('Error fetching alerts:', error);
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
});

router.get('/location', async (req, res) => {
  try {
    const { lat, lng, radius } = req.query;
    if (!lat || !lng) {
      return res
        .status(400)
        .json({ error: 'lat and lng are required' });
    }

    const latitude = parseFloat(lat as string);
    const longitude = parseFloat(lng as string);
    const radiusKm = radius ? parseFloat(radius as string) : 5;

    const alerts = await alertService.getAlertsByLocation(
      latitude,
      longitude,
      radiusKm
    );
    res.json(alerts);
  } catch (error) {
    console.error('Error fetching location alerts:', error);
    res.status(500).json({ error: 'Failed to fetch location alerts' });
  }
});

router.post('/', async (req, res) => {
  try {
    const alert = await alertService.createCustomAlert(req.body);
    res.status(201).json(alert);
  } catch (error) {
    console.error('Error creating alert:', error);
    res.status(500).json({ error: 'Failed to create alert' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const success = await alertService.deleteAlert(req.params.id);
    if (success) {
      res.json({ success: true });
    } else {
      res.status(404).json({ error: 'Alert not found' });
    }
  } catch (error) {
    console.error('Error deleting alert:', error);
    res.status(500).json({ error: 'Failed to delete alert' });
  }
});

router.post('/fetch-incidents', async (req, res) => {
  try {
    const { minLng, minLat, maxLng, maxLat } = req.body;
    const alerts = await alertService.fetchAndStoreIncidents({
      minLng,
      minLat,
      maxLng,
      maxLat,
    });
    res.json({
      newAlerts: alerts.length,
      alerts,
    });
  } catch (error) {
    console.error('Error fetching incidents:', error);
    res.status(500).json({ error: 'Failed to fetch incidents' });
  }
});

export default router;
