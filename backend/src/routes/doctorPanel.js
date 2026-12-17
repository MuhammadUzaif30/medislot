import { Router } from 'express';
import * as panel from '../controllers/doctorPanel.js';
import { requireRole } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { idParams, loginBody, updateDoctorBody } from '../utils/schemas.js';

export const doctorPanelRouter = Router()
  .post('/login', loginLimiter(), validate({ body: loginBody }), panel.login)
  .use(requireRole(ROLES.DOCTOR))
  .get('/appointments', panel.listAppointments)
  .patch('/appointments/:id/complete', validate({ params: idParams }), panel.complete)
  .patch('/appointments/:id/cancel', validate({ params: idParams }), panel.cancel)
  .get('/dashboard', panel.dashboard)
  .get('/me', panel.getMe)
  .put('/me', validate({ body: updateDoctorBody }), panel.updateMe);
