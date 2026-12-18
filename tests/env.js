// Shared settings for every Part B suite. The tests use their own database, so the
// development data in `medislot` is never touched.
export const API_URL = 'http://localhost:4000';
export const SITE_URL = 'http://localhost:5173';
export const PANEL_URL = 'http://localhost:5174';
export const TEST_DB_URI = 'mongodb://127.0.0.1:27017/medislot_e2e';

export const ACCOUNTS = {
  admin: { email: 'admin@medislot.test', password: 'Admin@1234' },
  doctor: { email: 'ayesha.siddiqui@medislot.test', password: 'Doctor@1234' },
  patient: { email: 'patient1@medislot.test', password: 'Patient@1234' },
};

// Environment for the API under test. The login limit is raised because the suites log in
// far more than 10 times a minute from one IP (docs/PROGRESS.md, P1 decisions).
export const API_ENV = {
  NODE_ENV: 'test',
  PORT: '4000',
  MONGODB_URI: TEST_DB_URI,
  LOGIN_RATE_LIMIT_MAX: '100000',
};
