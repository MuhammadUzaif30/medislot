import { Schema, model } from 'mongoose';

const appointmentSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    docId: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
    // Snapshots keep the record accurate if a profile or fee changes later
    userData: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      image: String,
    },
    docData: {
      name: { type: String, required: true },
      speciality: { type: String, required: true },
      image: String,
      fees: { type: Number, required: true },
    },
    slotDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    slotTime: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    amount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['booked', 'cancelled', 'completed'], default: 'booked' },
    paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
    stripeSessionId: { type: String, select: false },
    paidAt: Date,
    cancelledBy: { type: String, enum: ['patient', 'doctor', 'admin'] },
  },
  {
    timestamps: true,
    id: false,
    toJSON: {
      versionKey: false,
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret.stripeSessionId;
        return ret;
      },
    },
  },
);

// FR-08: one live appointment per doctor slot, enforced by the database even under concurrency.
// Partial indexes don't support $ne, so "not cancelled" lists the other two statuses.
appointmentSchema.index(
  { docId: 1, slotDate: 1, slotTime: 1 },
  {
    name: 'unique_live_slot',
    unique: true,
    partialFilterExpression: { status: { $in: ['booked', 'completed'] } },
  },
);
appointmentSchema.index({ userId: 1, createdAt: -1 });
appointmentSchema.index({ docId: 1, createdAt: -1 });
appointmentSchema.index({ createdAt: -1 });

/** The single status shown to people: completed > cancelled > paid > booked. */
appointmentSchema.virtual('displayStatus').get(function displayStatus() {
  if (this.status !== 'booked') return this.status;
  return this.paymentStatus === 'paid' ? 'paid' : 'booked';
});

export const Appointment = model('Appointment', appointmentSchema);
