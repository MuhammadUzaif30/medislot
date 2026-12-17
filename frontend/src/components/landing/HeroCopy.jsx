import { SPECIALITIES } from '../../lib/specialities.js';
import { Button } from '../ui/Button.jsx';
import { Emphasis } from './Emphasis.jsx';
import { HeroCta } from './HeroCta.jsx';
import { Masked } from './Masked.jsx';
import { SlotPreview } from './SlotPreview.jsx';

// Each scene has its own composition. Display type is split up for animation and hidden from
// assistive technology, which gets the plain title instead.

const plain = (text) => text.replaceAll('*', '');

/** Below the title, body copy rises after it. */
const Body = ({ text, delay, className = '' }) => (
  <p
    className={`hero-rise max-w-[40ch] text-lg text-balance text-sand-100 ${className}`}
    style={{ '--delay': `${delay}ms` }}
  >
    <Emphasis text={text} />
  </p>
);

function Welcome({ scene }) {
  return (
    <div className="flex h-full flex-col justify-between">
      <div className="pt-4 md:pt-8">
        <p className="heading-lg text-title text-sand-50">
          {scene.body.split(/(?<=,) /).map((line, i) => (
            <span key={line} className="block">
              <Masked delay={380 + i * 90}>
                <Emphasis text={line} />
              </Masked>
            </span>
          ))}
        </p>
        <div className="hero-rise mt-6 md:mt-8" style={{ '--delay': '640ms' }}>
          <Button to="/doctors" variant="accent" data-testid="hero-find-doctor">
            Find a doctor
          </Button>
        </div>
      </div>
      <h1 className="heading-lg text-wordmark text-sand-50">
        <span className="sr-only">{scene.title}</span>
        <span aria-hidden="true" className="flex">
          {[...scene.title].map((letter, i) => (
            <Masked key={i} delay={i * 55}>
              {letter}
            </Masked>
          ))}
        </span>
      </h1>
    </div>
  );
}

/** The headline finishes itself: scrolling rolls through the specialities. */
function Specialists({ scene, step }) {
  return (
    <div className="flex h-full flex-col justify-end md:justify-center">
      <h2 className="heading-lg text-display text-sand-50">
        <span className="sr-only">{scene.title}</span>
        <span aria-hidden="true">
          <Masked>Find the right</Masked>
          <br />
          <Masked delay={90}>
            <span className="block h-[1.2em] overflow-clip">
              <span
                className="block transition-transform duration-650"
                style={{ transform: `translateY(${(-100 / SPECIALITIES.length) * step}%)` }}
              >
                {SPECIALITIES.map((name) => (
                  <em
                    key={name}
                    className="block h-[1.2em] leading-[1.2] whitespace-nowrap text-teal-300"
                  >
                    {name}
                  </em>
                ))}
              </span>
            </span>
          </Masked>
        </span>
      </h2>
      <Body text={scene.body} delay={320} className="mt-6" />
    </div>
  );
}

function Availability({ scene, step }) {
  return (
    <div className="grid h-full content-end gap-8 md:grid-cols-12 md:content-center md:items-center">
      <div className="md:col-span-7">
        <h2 className="heading-lg text-title text-sand-50">
          <span className="sr-only">{plain(scene.title)}</span>
          <span aria-hidden="true">
            <Masked>Real availability,</Masked>
            <br />
            <Masked delay={90}>
              <em className="text-teal-300">no phone calls</em>
            </Masked>
          </span>
        </h2>
        <Body text={scene.body} delay={300} className="mt-6 max-md:hidden" />
      </div>
      <div
        className="hero-rise md:col-span-5 md:justify-self-end"
        style={{ '--delay': '160ms', '--rise': '64px' }}
      >
        <SlotPreview step={step} />
      </div>
    </div>
  );
}

function Ready({ scene }) {
  return (
    <div className="flex h-full flex-col justify-end md:justify-center">
      <h2 className="heading-lg text-display text-sand-50">
        <span className="sr-only">{plain(scene.title)}</span>
        <span aria-hidden="true">
          <Masked>We’re ready</Masked>
          <br />
          <Masked delay={90}>
            when <em className="text-teal-300">you</em> are.
          </Masked>
        </span>
      </h2>
      <div className="hero-rise mt-10" style={{ '--delay': '320ms' }}>
        <HeroCta cta={scene.cta} />
      </div>
    </div>
  );
}

export const COPY = {
  welcome: Welcome,
  specialists: Specialists,
  availability: Availability,
  ready: Ready,
};
