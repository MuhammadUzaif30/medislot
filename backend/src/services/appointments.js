import { Appointment } from '../models/Appointment.js';
import { Doctor } from '../models/Doctor.js';
import { AppError } from '../utils/AppError.js';
import { closeCheckout } from './payments.js';
import { dateProblem, timeProblem, upcomingSlots } from '../utils/slots.js';

const isSlotCollision = (error) => error.code === 11000 && Boolean(error.keyPattern?.slotTime);

function assertDateOpen(date, field) {
  const problem = dateProblem(date);
  if (problem) throw new AppError(400, problem, { [field]: problem });
}

export async function findDoctor(id) {
  const doctor = await Doctor.findById(id);
  if (!doctor) throw new AppError(404, 'We couldn’t find that doctor.');
  return doctor;
}

/** Free slots for one doctor on one date. An unavailable doctor has none. */
export async function freeSlots(docId, date) {
  assertDateOpen(date, 'date');
  const doctor = await findDoctor(docId);
  if (!doctor.available) return { date, available: false, slots: [] };

  const taken = await Appointment.distinct('slotTime', {
    docId: doctor._id,
    slotDate: date,
    status: { $in: ['booked', 'completed'] },
  });
  return {
    date,
    available: true,
    slots: upcomingSlots(date).filter((time) => !taken.includes(time)),
  };
}

export async function bookAppointment(user, { docId, slotDate, slotTime }) {
  assertDateOpen(slotDate, 'slotDate');
  const problem = timeProblem(slotDate, slotTime);
  if (problem) throw new AppError(400, problem, { slotTime: problem });

  const doctor = await findDoctor(docId);
  if (!doctor.available) {
    throw new AppError(400, 'This doctor isn’t taking appointments right now. Try another doctor.');
  }

  try {
    return await Appointment.create({
      userId: user._id,
      docId: doctor._id,
      userData: { name: user.name, email: user.email, image: user.image },
      docData: {
        name: doctor.name,
        speciality: doctor.speciality,
        image: doctor.image,
        fees: doctor.fees,
      },
      slotDate,
      slotTime,
      amount: doctor.fees,
    });
  } catch (error) {
    if (isSlotCollision(error)) {
      throw new AppError(409, 'Someone just booked that slot. Please choose another time.');
    }
    throw error;
  }
}

/**
 * Moves a booked appointment to its final status. The status check is part of the update, so two
 * simultaneous requests (say, cancel and complete) can't both succeed.
 * @param {string} id
 * @param {object} owner extra filter that limits who may act, e.g. `{ userId }`; `{}` for admins
 * @param {object} changes fields to set
 */
async function closeAppointment(id, owner, changes) {
  const updated = await Appointment.findOneAndUpdate(
    { _id: id, status: 'booked', ...owner },
    { $set: changes },
    { returnDocument: 'after', runValidators: true, projection: '+stripeSessionId' },
  );
  if (updated) {
    // Nobody should be able to pay for it from a Stripe page that is still open
    if (updated.paymentStatus === 'unpaid') await closeCheckout(updated.stripeSessionId);
    return updated;
  }

  const existing = await Appointment.findById(id);
  if (!existing) throw new AppError(404, 'We couldn’t find that appointment.');
  const [[field, ownerId] = []] = Object.entries(owner);
  if (field && !existing[field].equals(ownerId)) {
    throw new AppError(403, 'This appointment belongs to someone else.');
  }
  throw new AppError(409, `This appointment is already ${existing.status} and can’t be changed.`);
}

export const cancelAppointment = (id, cancelledBy, owner = {}) =>
  closeAppointment(id, owner, { status: 'cancelled', cancelledBy });

export const completeAppointment = (id, owner) =>
  closeAppointment(id, owner, { status: 'completed' });
