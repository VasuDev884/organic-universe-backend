import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema({
  name:      { type: String, required: true, trim: true },
  company:   { type: String, trim: true, default: '' },
  phone:     { type: String, required: true, trim: true },
  email:     { type: String, required: true, trim: true, lowercase: true },
  service:   { type: String, required: true },
  message:   { type: String, required: true },
  status:    { type: String, enum: ['new', 'contacted', 'converted', 'closed'], default: 'new' },
  notes:     { type: String, default: '' },
  source:    { type: String, default: 'website' },
}, { timestamps: true });

export default mongoose.model('Contact', contactSchema);
