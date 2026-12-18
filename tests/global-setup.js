// Loads fresh seed data into the test database before every full run.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { API_ENV } from './env.js';

export default function globalSetup() {
  execFileSync(process.execPath, ['scripts/seed.mjs'], {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    env: { ...process.env, ...API_ENV },
    stdio: 'inherit',
  });
}
