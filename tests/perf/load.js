/* global __ENV */
// P9 load test (NFR-02, M8, M9): 50 virtual users for 2 minutes against the doctor list,
// slots and patient login endpoints. Run with Docker from the repo root:
//   docker run --rm --network host -v "$PWD/tests:/tests" grafana/k6 run \
//     --summary-export /tests/results/nfr/k6/summary.json /tests/perf/load.js
import http from 'k6/http';
import { check, sleep } from 'k6';

const API = __ENV.API_URL || 'http://127.0.0.1:4000';

export const options = {
  scenarios: {
    browse_and_login: { executor: 'constant-vus', vus: 50, duration: '2m' },
  },
  thresholds: {
    // Targets from NFR-RESULTS.md: p95 under 500 ms, error rate under 1%
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
    'http_req_duration{endpoint:doctors}': ['p(95)<500'],
    'http_req_duration{endpoint:slots}': ['p(95)<500'],
    'http_req_duration{endpoint:login}': ['p(95)<500'],
  },
  summaryTrendStats: ['avg', 'min', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
};

export function setup() {
  const doctors = http.get(`${API}/api/doctors`).json('data.doctors');
  const ids = doctors.filter((d) => d.available).map((d) => d._id);
  const dates = [];
  for (let i = 1; i <= 6; i += 1) {
    dates.push(new Date(Date.now() + i * 86_400_000).toISOString().slice(0, 10));
  }
  return { ids, dates };
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const PATIENTS = ['patient1', 'patient2', 'patient3'];

export default function ({ ids, dates }) {
  const list = http.get(`${API}/api/doctors`, { tags: { endpoint: 'doctors' } });
  check(list, { 'doctors 200': (r) => r.status === 200 });

  const slots = http.get(`${API}/api/doctors/${pick(ids)}/slots?date=${pick(dates)}`, {
    tags: { endpoint: 'slots' },
  });
  check(slots, { 'slots 200': (r) => r.status === 200 });

  const login = http.post(
    `${API}/api/users/login`,
    JSON.stringify({ email: `${pick(PATIENTS)}@medislot.test`, password: 'Patient@1234' }),
    { headers: { 'Content-Type': 'application/json' }, tags: { endpoint: 'login' } },
  );
  check(login, { 'login 200 with token': (r) => r.status === 200 && !!r.json('data.token') });

  sleep(1);
}
