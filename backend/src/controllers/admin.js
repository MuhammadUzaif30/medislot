import { Appointment } from '../models/Appointment.js';
import { Doctor } from '../models/Doctor.js';
import { User } from '../models/User.js';
import { cancelAppointment, findDoctor } from '../services/appointments.js';
import { authenticateAdmin, hashPassword, signToken } from '../services/auth.js';
import { removeImage, saveImage } from '../services/images.js';
import { appointmentStats } from '../services/stats.js';
import { ROLES } from '../utils/constants.js';
import { respond } from '../utils/respond.js';

export function login(req, res) {
  const { email, password } = req.valid.body;
  const admin = authenticateAdmin(email, password);
  respond(res, { token: signToken('admin', ROLES.ADMIN), admin }, 'Welcome back.');
}

export async function addDoctor(req, res) {
  const { password, ...fields } = req.valid.body;
  const hash = await hashPassword(password);
  const image = await saveImage(req.file);
  try {
    const doctor = await Doctor.create({ ...fields, password: hash, image });
    respond(res, { doctor }, 'Doctor added.', 201);
  } catch (error) {
    await removeImage(image); // don't leave an orphan file behind, e.g. on a duplicate email
    throw error;
  }
}

export async function listDoctors(_req, res) {
  respond(res, { doctors: await Doctor.find().sort({ createdAt: -1, name: 1 }) });
}

/** Sets availability when the body names a value, otherwise flips the current one. */
export async function setAvailability(req, res) {
  const doctor = await findDoctor(req.valid.params.id);
  doctor.available = req.valid.body.available ?? !doctor.available;
  await doctor.save();
  const message = `${doctor.name} is now ${doctor.available ? 'available' : 'unavailable'}.`;
  respond(res, { doctor }, message);
}

export async function listAppointments(_req, res) {
  respond(res, { appointments: await Appointment.find().sort({ createdAt: -1, _id: -1 }) });
}

export async function cancel(req, res) {
  const appointment = await cancelAppointment(req.valid.params.id, 'admin');
  respond(res, { appointment }, 'Appointment cancelled.');
}

export async function dashboard(_req, res) {
  const [doctors, patients, stats] = await Promise.all([
    Doctor.countDocuments(),
    User.countDocuments(),
    appointmentStats(),
  ]);
  respond(res, {
    doctors,
    patients,
    appointments: stats.total,
    revenue: stats.earned,
    byStatus: stats.byStatus,
    trend: stats.trend,
    latestAppointments: stats.latest,
  });
}
