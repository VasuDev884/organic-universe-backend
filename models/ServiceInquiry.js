import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  title:     { type: String, required: true },
  desc:      { type: String, default: '' },
  status:    { type: String, enum: ['active', 'inactive'], default: 'active' },
  inquiries: { type: Number, default: 0 },
  order:     { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('Service', serviceSchema);
