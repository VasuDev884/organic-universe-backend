import express from 'express';
import Client from '../models/Client.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// PUBLIC: Get all active clients
router.get('/public', async (req, res) => {
  try {
    const clients = await Client.find({ status: 'active' }).sort({ name: 1 });
    res.json(clients);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ADMIN: Get all
router.get('/', authMiddleware, async (req, res) => {
  try {
    const clients = await Client.find().sort({ createdAt: -1 });
    res.json(clients);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ADMIN: Create
router.post('/', authMiddleware, async (req, res) => {
  try {
    const client = await Client.create(req.body);
    res.status(201).json(client);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// ADMIN: Update
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const client = await Client.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!client) return res.status(404).json({ message: 'Not found' });
    res.json(client);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// ADMIN: Delete
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await Client.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
