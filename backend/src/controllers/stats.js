import { Appointment } from '../models/Appointment.js';
import { Doctor } from '../models/Doctor.js';
import { respond } from '../utils/respond.js';

/** Public totals for the landing page. Counts only, nothing about individuals. */
export async function publicStats(_req, res) {
  const [doctors, specialities, appointments] = await Promise.all([
    Doctor.countDocuments(),
    Doctor.distinct('speciality'),
    Appointment.countDocuments(),
  ]);
  respond(res, { doctors, specialities: specialities.length, appointments });
}
