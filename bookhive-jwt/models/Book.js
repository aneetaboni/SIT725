import mongoose from 'mongoose';
const BookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  isbn: String,
  copiesTotal: { type: Number, default: 1 },
  copiesAvailable: { type: Number, default: 1 },
  status: { type: String, enum: ['available','unavailable'], default: 'available' },
  avgRating: { type: Number, default: 0 }
}, { timestamps: true });
export default mongoose.model('Book', BookSchema);
