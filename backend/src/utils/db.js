import mongoose from 'mongoose';
import { env } from './env.js';
import { User } from '../models/User.js';
import { Doctor } from '../models/Doctor.js';
import { Appointment } from '../models/Appointment.js';

mongoose.set('strictQuery', true);

/** Connects and waits for every index, so the double-booking guard exists before traffic does. */
export async function connectDb() {
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 20_000 });
  await Promise.all([User.init(), Doctor.init(), Appointment.init()]);
}

export const disconnectDb = () => mongoose.disconnect();
