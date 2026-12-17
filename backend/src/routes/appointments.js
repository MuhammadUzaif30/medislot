import { Router } from 'express';
import * as appointments from '../controllers/appointments.js';
import { requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { bookBody, idParams } from '../utils/schemas.js';

export const appointmentsRouter = Router()
  .use(requireRole(ROLES.PATIENT))
  .post('/', validate({ body: bookBody }), appointments.book)
  .get('/mine', appointments.listMine)
  .patch('/:id/cancel', validate({ params: idParams }), appointments.cancelMine);
