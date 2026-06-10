import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes    from './routes/auth.js';
import contactRoutes from './routes/contacts.js';
import serviceRoutes from './routes/services.js';
import clientRoutes  from './routes/clients.js';
import Admin   from './models/Admin.js';
import Service from './models/ServiceInquiry.js';

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 5000;

// ── CORS — allow all origins ──────────────────────────────────────────────────
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false,
}));

// Handle preflight requests
app.options('*', cors());

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/clients',  clientRoutes);

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// ── Seed defaults ─────────────────────────────────────────────────────────────
async function seedDefaults() {
  try {
    const adminExists = await Admin.findOne({ username: process.env.ADMIN_USERNAME || 'admin' });
    if (!adminExists) {
      await Admin.create({
        username: process.env.ADMIN_USERNAME || 'admin',
        password: process.env.ADMIN_PASSWORD || 'organic2024',
        email:    'organicuniverse1@gmail.com',
      });
      console.log('✅ Default admin created  →  admin / organic2024');
    }

    const svcCount = await Service.countDocuments();
    if (svcCount === 0) {
      await Service.insertMany([
        { title:'Organic Certification',      desc:'Complete end-to-end certification support.', status:'active', inquiries:0, order:1 },
        { title:'Compliance Management',      desc:'Ongoing compliance support.',                status:'active', inquiries:0, order:2 },
        { title:'Food Processing Consultancy',desc:'End-to-end food processing solutions.',      status:'active', inquiries:0, order:3 },
        { title:'Appeals & Legal Support',    desc:'Expert guidance through non-compliance.',    status:'active', inquiries:0, order:4 },
      ]);
      console.log('✅ Default services seeded');
    }
  } catch (err) {
    console.error('Seed error:', err.message);
  }
}

// ── Connect & start ───────────────────────────────────────────────────────────
mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('✅ MongoDB connected');
    await seedDefaults();
    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });

export default app;
