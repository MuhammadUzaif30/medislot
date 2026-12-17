import { Schema, model } from 'mongoose';
import { addressSchema } from './address.js';
import { SPECIALITIES } from '../utils/constants.js';

const doctorSchema = new Schema(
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
    image: { type: String, required: true },
    speciality: { type: String, required: true, enum: SPECIALITIES, index: true },
    degree: { type: String, required: true, trim: true, maxlength: 100 },
    experience: { type: Number, required: true, min: 0, max: 50 },
    about: { type: String, required: true, trim: true, maxlength: 1000 },
    fees: { type: Number, required: true, min: 500, max: 50_000 },
    address: { type: addressSchema, default: () => ({}) },
    available: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (_doc, ret) => {
        delete ret.password;
        return ret;
      },
    },
  },
);

export const Doctor = model('Doctor', doctorSchema);
