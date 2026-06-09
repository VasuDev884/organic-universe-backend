import express from 'express';
import Contact from '../models/Contact.js';
import { authMiddleware } from '../middleware/auth.js';
import nodemailer from 'nodemailer';

const router = express.Router();

// Create transporter
const getTransporter = () => nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

// PUBLIC: Submit contact form
router.post('/', async (req, res) => {
  try {
    const { name, company, phone, email, service, message } = req.body;

    // Validate
    if (!name || !phone || !email || !service || !message)
      return res.status(400).json({ message: 'All required fields must be filled' });

    // Save to DB
    const contact = await Contact.create({ name, company, phone, email, service, message });

    // Try to send notification email (don't fail if email fails)
    try {
      const transporter = getTransporter();
      await transporter.sendMail({
        from: `"Organic Universe Website" <${process.env.EMAIL_USER}>`,
        to: process.env.NOTIFY_EMAIL,
        subject: `🌿 New Inquiry: ${name} - ${service}`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f8fdf8;padding:24px;border-radius:12px;">
            <h2 style="color:#2E7D32;margin-bottom:20px;">New Contact Form Submission</h2>
            <table style="width:100%;border-collapse:collapse;">
              <tr><td style="padding:8px 0;color:#666;font-size:13px;width:120px">Name:</td><td style="padding:8px 0;font-weight:600">${name}</td></tr>
              <tr><td style="padding:8px 0;color:#666;font-size:13px">Company:</td><td style="padding:8px 0">${company || '—'}</td></tr>
              <tr><td style="padding:8px 0;color:#666;font-size:13px">Phone:</td><td style="padding:8px 0"><a href="tel:${phone}">${phone}</a></td></tr>
              <tr><td style="padding:8px 0;color:#666;font-size:13px">Email:</td><td style="padding:8px 0"><a href="mailto:${email}">${email}</a></td></tr>
              <tr><td style="padding:8px 0;color:#666;font-size:13px">Service:</td><td style="padding:8px 0;color:#2E7D32;font-weight:600">${service}</td></tr>
            </table>
            <div style="background:white;border-left:4px solid #2E7D32;padding:16px;border-radius:8px;margin-top:16px;">
              <p style="color:#333;margin:0;line-height:1.6">${message}</p>
            </div>
            <p style="color:#999;font-size:12px;margin-top:20px">Submitted: ${new Date().toLocaleString('en-IN')}</p>
          </div>
        `,
      });
    } catch (emailErr) {
      console.log('Email notification failed (non-critical):', emailErr.message);
    }

    res.status(201).json({ success: true, message: 'Inquiry submitted successfully', id: contact._id });
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit inquiry', error: err.message });
  }
});

// ADMIN: Get all contacts
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { status, search, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { company: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];

    const total = await Contact.countDocuments(filter);
    const contacts = await Contact.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ contacts, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADMIN: Get single contact
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) return res.status(404).json({ message: 'Not found' });
    res.json(contact);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADMIN: Update status / notes
router.patch('/:id', authMiddleware, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const update = {};
    if (status) update.status = status;
    if (notes !== undefined) update.notes = notes;

    const contact = await Contact.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!contact) return res.status(404).json({ message: 'Not found' });
    res.json(contact);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADMIN: Delete
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await Contact.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADMIN: Stats
router.get('/stats/summary', authMiddleware, async (req, res) => {
  try {
    const total = await Contact.countDocuments();
    const newLeads = await Contact.countDocuments({ status: 'new' });
    const contacted = await Contact.countDocuments({ status: 'contacted' });
    const converted = await Contact.countDocuments({ status: 'converted' });

    const today = new Date(); today.setHours(0,0,0,0);
    const todayCount = await Contact.countDocuments({ createdAt: { $gte: today } });

    const byService = await Contact.aggregate([
      { $group: { _id: '$service', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({ total, newLeads, contacted, converted, todayCount, byService });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
