import { Appointment } from '../models/Appointment.js';
import { addDays, clinicNow } from '../utils/slots.js';

const LATEST_COUNT = 5;
const TREND_PAST_DAYS = 7;
const TREND_DAYS = 14; // the past week plus the bookable week

const countIf = (condition) => ({ $sum: { $cond: [condition, 1, 0] } });
const isStatus = (status) => ({ $eq: ['$status', status] });
const isPaid = { $eq: ['$paymentStatus', 'paid'] };

/** Money counts once an appointment shows as "paid" or "completed"; cancelled ones never count. */
const isEarned = { $or: [isStatus('completed'), { $and: [isStatus('booked'), isPaid] }] };

/** Figures shared by both dashboards. `match` limits them to one doctor, or `{}` for everyone. */
export async function appointmentStats(match = {}) {
  const firstDay = addDays(clinicNow().date, -TREND_PAST_DAYS);
  const days = Array.from({ length: TREND_DAYS }, (_, i) => addDays(firstDay, i));

  const [[totals], perDay, patientIds, latest] = await Promise.all([
    Appointment.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          booked: countIf({ $and: [isStatus('booked'), { $not: [isPaid] }] }),
          paid: countIf({ $and: [isStatus('booked'), isPaid] }),
          completed: countIf(isStatus('completed')),
          cancelled: countIf(isStatus('cancelled')),
          earned: { $sum: { $cond: [isEarned, '$amount', 0] } },
        },
      },
    ]),
    Appointment.aggregate([
      { $match: { ...match, slotDate: { $gte: days[0], $lte: days.at(-1) } } },
      { $group: { _id: '$slotDate', count: { $sum: 1 } } },
    ]),
    Appointment.distinct('userId', match),
    Appointment.find(match).sort({ createdAt: -1, _id: -1 }).limit(LATEST_COUNT),
  ]);

  const countByDay = new Map(perDay.map((day) => [day._id, day.count]));
  const {
    total = 0,
    earned = 0,
    booked = 0,
    paid = 0,
    completed = 0,
    cancelled = 0,
  } = totals ?? {};

  return {
    total,
    earned,
    byStatus: { booked, paid, completed, cancelled },
    patients: patientIds.length,
    trend: days.map((date) => ({ date, count: countByDay.get(date) ?? 0 })),
    latest,
  };
}
