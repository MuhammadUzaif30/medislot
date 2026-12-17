import { Button } from '../ui/Button.jsx';
import { PHOTOS } from './hero-content.js';

/** The hero for visitors who prefer reduced motion: the same message as a still collage. */
export function HeroStatic() {
  return (
    <section
      id="hero"
      aria-label="Introduction"
      data-testid="hero-static"
      className="container-page grid min-h-svh content-center items-center gap-12 pt-28 pb-16 lg:grid-cols-2"
    >
      <div>
        <h1 className="heading-lg text-title">
          Your doctor, <em>on your schedule.</em>
        </h1>
        <p className="mt-6 max-w-[40ch] text-lg text-ink-600">
          Six specialities, real open times, and a booking that takes under a minute.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button to="/doctors" variant="accent" data-testid="hero-book">
            Book an appointment
          </Button>
          <Button to="/#specialities" variant="secondary" data-testid="hero-browse-specialities">
            Browse specialities
          </Button>
        </div>
      </div>
      <div aria-hidden="true" className="grid grid-cols-4 gap-3">
        {PHOTOS.map(({ name }) => (
          <img
            key={name}
            src={`/collage/${name}.webp`}
            alt=""
            width={640}
            height={800}
            className="rounded-image"
          />
        ))}
      </div>
    </section>
  );
}
