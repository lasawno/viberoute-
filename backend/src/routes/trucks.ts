import express from 'express';
import { TruckProfile } from '../models/TruckProfile.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const trucks = await TruckProfile.find();
    res.json(trucks);
  } catch (error) {
    console.error('Error fetching trucks:', error);
    res.status(500).json({ error: 'Failed to fetch truck profiles' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const truck = await TruckProfile.findById(req.params.id);
    if (!truck) {
      return res.status(404).json({ error: 'Truck not found' });
    }
    res.json(truck);
  } catch (error) {
    console.error('Error fetching truck:', error);
    res.status(500).json({ error: 'Failed to fetch truck profile' });
  }
});

router.post('/', async (req, res) => {
  try {
    const truck = new TruckProfile(req.body);
    await truck.save();
    res.status(201).json(truck);
  } catch (error) {
    console.error('Error creating truck:', error);
    res.status(500).json({ error: 'Failed to create truck profile' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const truck = await TruckProfile.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!truck) {
      return res.status(404).json({ error: 'Truck not found' });
    }
    res.json(truck);
  } catch (error) {
    console.error('Error updating truck:', error);
    res.status(500).json({ error: 'Failed to update truck profile' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const truck = await TruckProfile.findByIdAndDelete(req.params.id);
    if (!truck) {
      return res.status(404).json({ error: 'Truck not found' });
    }
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting truck:', error);
    res.status(500).json({ error: 'Failed to delete truck profile' });
  }
});

export default router;
