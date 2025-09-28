import mongoose from 'mongoose';

const RefreshTokenSchema = new mongoose.Schema({
  token: String,
  expiresAt: Date
}, {_id:false});

const UserSchema = new mongoose.Schema({
  name:  { type: String, required: true, trim: true, unique: true }, // optional if usernames must be unique
  email: { type: String, required: true, trim: true, lowercase: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['user','admin'], default: 'user' },
  notifications: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: false },
    phone: { type: String }
  },
  refreshTokens: [RefreshTokenSchema]
}, { timestamps: true });

export default mongoose.model('User', UserSchema);
