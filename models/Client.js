import mongoose from 'mongoose';

const clientSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  industry: { type: String, default: '' },
  since:    { type: String, default: '' },
  status:   { type: String, enum: ['active','inactive'], default: 'active' },
  logo:     { type: String, default: '' },
  website:  { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('Client', clientSchema);
