import { Schema, model } from 'mongoose';
import { addressSchema } from './address.js';
import { DEFAULT_AVATAR, GENDERS } from '../utils/constants.js';

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 100,
    },
    password: { type: String, required: true, select: false },
    image: { type: String, default: DEFAULT_AVATAR },
    phone: { type: String, default: '' },
    address: { type: addressSchema, default: () => ({}) },
    gender: { type: String, enum: GENDERS, default: 'unspecified' },
    dob: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      // A freshly created document still holds the hash in memory, so drop it here too
      transform: (_doc, ret) => {
        delete ret.password;
        return ret;
      },
    },
  },
);

export const User = model('User', userSchema);
