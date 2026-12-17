import { Schema } from 'mongoose';

export const addressSchema = new Schema(
  {
    line1: { type: String, trim: true, maxlength: 120, default: '' },
    line2: { type: String, trim: true, maxlength: 120, default: '' },
  },
  { _id: false },
);
