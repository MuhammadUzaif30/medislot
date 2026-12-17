import { Link } from 'react-router-dom';
import { SPECIALITIES, specialityPath } from '../../lib/specialities.js';
import { Logo } from './Logo.jsx';

const slug = (text) => text.toLowerCase().replaceAll(' ', '-');

const COLUMNS = [
  {
    title: 'Patients',
    links: [
      { to: '/doctors', label: 'Find a doctor' },
      { to: '/#how-it-works', label: 'How it works' },
      { to: '/register', label: 'Create account' },
      { to: '/login', label: 'Log in' },
    ],
  },
  {
    title: 'Specialities',
    links: SPECIALITIES.map((name) => ({ to: specialityPath(name), label: name })),
  },
];

export function Footer() {
  return (
    <footer className="on-dark bg-teal-950 text-sand-100">
      <div className="container-page grid gap-12 pt-16 pb-12 sm:grid-cols-2 lg:grid-cols-12 lg:pt-24">
        <div className="sm:col-span-2 lg:col-span-5">
          <Logo onDark className="text-sand-50" />
          <p className="mt-6 max-w-[34ch] text-sand-200">
            Book trusted specialists across Pakistan, without the phone calls.
          </p>
        </div>

        {COLUMNS.map(({ title, links }) => (
          <nav key={title} aria-label={title} className="lg:col-span-2">
            <h2 className="label text-teal-300">{title}</h2>
            <ul className="mt-4">
              {links.map(({ to, label }) => (
                <li key={to}>
                  <Link
                    to={to}
                    data-testid={`footer-${slug(label)}`}
                    className="inline-flex min-h-9 items-center text-sm underline-offset-4 hover:text-sand-50 hover:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="lg:col-span-3">
          <h2 className="label text-teal-300">Contact</h2>
          <address className="mt-4 text-sm not-italic">
            <a
              href="mailto:hello@medislot.test"
              data-testid="footer-email"
              className="inline-flex min-h-9 items-center underline-offset-4 hover:text-sand-50 hover:underline"
            >
              hello@medislot.test
            </a>
            <p className="pt-1.5">Every day, 10:00 to 21:00</p>
            <p className="pt-3">Karachi, Pakistan</p>
          </address>
        </div>
      </div>
      <div className="container-page">
        <p className="border-t border-sand-50/15 py-6 text-sm text-sand-200">
          © MediSlot — a university project
        </p>
      </div>
    </footer>
  );
}
