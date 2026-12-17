import { Router } from 'express';
import * as doctors from '../controllers/doctors.js';
import { validate } from '../middleware/validate.js';
import { doctorsQuery, idParams, slotsQuery } from '../utils/schemas.js';

export const doctorsRouter = Router()
  .get('/', validate({ query: doctorsQuery }), doctors.listDoctors)
  .get('/:id', validate({ params: idParams }), doctors.getDoctor)
  .get('/:id/slots', validate({ params: idParams, query: slotsQuery }), doctors.getSlots);
