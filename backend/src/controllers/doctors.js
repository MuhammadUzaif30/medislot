import { Doctor } from '../models/Doctor.js';
import { findDoctor, freeSlots } from '../services/appointments.js';
import { respond } from '../utils/respond.js';

/** The public profile leaves out the email, because it is the doctor's login. */
function publicProfile(doctor) {
  const profile = doctor.toJSON();
  delete profile.email;
  return profile;
}

export async function listDoctors(req, res) {
  const doctors = await Doctor.find(req.valid.query).sort({ available: -1, name: 1 });
  respond(res, { doctors: doctors.map(publicProfile) });
}

export async function getDoctor(req, res) {
  respond(res, { doctor: publicProfile(await findDoctor(req.valid.params.id)) });
}

export async function getSlots(req, res) {
  respond(res, await freeSlots(req.valid.params.id, req.valid.query.date));
}
