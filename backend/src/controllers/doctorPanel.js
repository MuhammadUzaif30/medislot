import { Appointment } from '../models/Appointment.js';
import { Doctor } from '../models/Doctor.js';
import { cancelAppointment, completeAppointment } from '../services/appointments.js';
import { authenticate, signToken } from '../services/auth.js';
import { appointmentStats } from '../services/stats.js';
import { ROLES } from '../utils/constants.js';
import { respond } from '../utils/respond.js';

export async function login(req, res) {
  const { email, password } = req.valid.body;
  const doctor = await authenticate(Doctor, email, password);
  respond(res, { token: signToken(doctor._id, ROLES.DOCTOR), doctor }, 'Welcome back.');
}

export async function listAppointments(req, res) {
  const appointments = await Appointment.find({ docId: req.account._id }).sort({
    createdAt: -1,
    _id: -1,
  });
  respond(res, { appointments });
}

export async function complete(req, res) {
  const appointment = await completeAppointment(req.valid.params.id, { docId: req.account._id });
  respond(res, { appointment }, 'Appointment marked as completed.');
}

export async function cancel(req, res) {
  const appointment = await cancelAppointment(req.valid.params.id, 'doctor', {
    docId: req.account._id,
  });
  respond(res, { appointment }, 'Appointment cancelled.');
}

export async function dashboard(req, res) {
  const stats = await appointmentStats({ docId: req.account._id });
  respond(res, {
    earnings: stats.earned,
    appointments: stats.total,
    patients: stats.patients,
    byStatus: stats.byStatus,
    trend: stats.trend,
    latestAppointments: stats.latest,
  });
}

export function getMe(req, res) {
  respond(res, { doctor: req.account });
}

export async function updateMe(req, res) {
  const doctor = req.account;
  const { address, ...fields } = req.valid.body;
  doctor.set(fields);
  if (address) doctor.set({ address: { ...doctor.address.toObject(), ...address } });
  await doctor.save();
  respond(res, { doctor }, 'Profile updated.');
}
