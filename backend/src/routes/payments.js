import express, { Router } from 'express';
import * as payments from '../controllers/payments.js';
import { requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { appointmentIdParams, verifyPaymentQuery } from '../utils/schemas.js';

const patient = requireRole(ROLES.PATIENT);

export const paymentsRouter = Router()
  .post(
    '/checkout/:appointmentId',
    patient,
    validate({ params: appointmentIdParams }),
    payments.checkout,
  )
  .get('/verify', patient, validate({ query: verifyPaymentQuery }), payments.verify);

/** Stripe signs the exact bytes it sends, so this route must run before the JSON parser. */
export const webhookRouter = Router().post(
  '/',
  express.raw({ type: () => true, limit: '1mb' }),
  payments.webhook,
);
