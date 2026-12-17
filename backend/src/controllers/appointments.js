import { Appointment } from '../models/Appointment.js';
import { bookAppointment, cancelAppointment } from '../services/appointments.js';
import { respond } from '../utils/respond.js';

export async function book(req, res) {
  const appointment = await bookAppointment(req.account, req.valid.body);
  respond(res, { appointment }, 'Your appointment is booked.', 201);
}

export async function listMine(req, res) {
  const appointments = await Appointment.find({ userId: req.account._id }).sort({
    createdAt: -1,
    _id: -1,
  });
  respond(res, { appointments });
}

export async function cancelMine(req, res) {
  const appointment = await cancelAppointment(req.valid.params.id, 'patient', {
    userId: req.account._id,
  });
  respond(res, { appointment }, 'Appointment cancelled.');
}
