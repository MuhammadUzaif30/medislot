import { Router } from 'express';
import { notImplemented } from '../controllers/payments.js';
import { requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { appointmentIdParams } from '../utils/schemas.js';

const patient = requireRole(ROLES.PATIENT);

export const paymentsRouter = Router()
  .post(
    '/checkout/:appointmentId',
    patient,
    validate({ params: appointmentIdParams }),
    notImplemented,
  )
  .get('/verify', patient, notImplemented)
  .post('/webhook', notImplemented);
