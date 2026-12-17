import { Router } from 'express';
import * as admin from '../controllers/admin.js';
import { requireRole } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import { uploadImage } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { availabilityBody, createDoctorBody, idParams, loginBody } from '../utils/schemas.js';

export const adminRouter = Router()
  .post('/login', loginLimiter(), validate({ body: loginBody }), admin.login)
  .use(requireRole(ROLES.ADMIN))
  .post(
    '/doctors',
    uploadImage,
    validate({ body: createDoctorBody }, { imageRequired: true }),
    admin.addDoctor,
  )
  .get('/doctors', admin.listDoctors)
  .patch(
    '/doctors/:id/availability',
    validate({ params: idParams, body: availabilityBody }),
    admin.setAvailability,
  )
  .get('/appointments', admin.listAppointments)
  .patch('/appointments/:id/cancel', validate({ params: idParams }), admin.cancel)
  .get('/dashboard', admin.dashboard);
