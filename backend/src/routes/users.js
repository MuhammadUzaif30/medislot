import { Router } from 'express';
import * as users from '../controllers/users.js';
import { requireRole } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import { uploadImage } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { loginBody, registerBody, updateUserBody } from '../utils/schemas.js';

const patient = requireRole(ROLES.PATIENT);

export const usersRouter = Router()
  .post('/register', validate({ body: registerBody }), users.register)
  .post('/login', loginLimiter(), validate({ body: loginBody }), users.login)
  .get('/me', patient, users.getMe)
  .put('/me', patient, uploadImage, validate({ body: updateUserBody }), users.updateMe);
