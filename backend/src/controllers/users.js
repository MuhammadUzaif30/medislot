import { User } from '../models/User.js';
import { authenticate, hashPassword, signToken } from '../services/auth.js';
import { removeImage, saveImage } from '../services/images.js';
import { ROLES } from '../utils/constants.js';
import { respond } from '../utils/respond.js';

const session = (user) => ({ token: signToken(user._id, ROLES.PATIENT), user });

export async function register(req, res) {
  const { name, email, password } = req.valid.body;
  // A duplicate email trips the unique index, which the error handler reports as a 409
  const user = await User.create({ name, email, password: await hashPassword(password) });
  respond(res, session(user), 'Your account is ready.', 201);
}

export async function login(req, res) {
  const { email, password } = req.valid.body;
  respond(res, session(await authenticate(User, email, password)), 'Welcome back.');
}

export function getMe(req, res) {
  respond(res, { user: req.account });
}

export async function updateMe(req, res) {
  const user = req.account;
  const { address, dob, ...fields } = req.valid.body;
  const previousImage = user.image;

  user.set(fields);
  if (address) user.set({ address: { ...user.address.toObject(), ...address } });
  if (dob !== undefined) user.dob = dob === '' ? null : new Date(`${dob}T00:00:00Z`);
  if (req.file) user.image = await saveImage(req.file);

  await user.save();
  if (req.file) await removeImage(previousImage);
  respond(res, { user }, 'Profile updated.');
}
