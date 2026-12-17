import { cx } from '../../lib/cx.js';
import { Reveal } from '../ui/Reveal.jsx';

const [lead, ...others] = [
  {
    quote:
      'I booked a dermatologist during my lunch break and sat in her clinic the next evening. I never had to wait on hold.',
    name: 'Sadia',
    city: 'Lahore',
  },
  {
    quote:
      'My father reads the fee and the time before we leave home. That alone has calmed things.',
    name: 'Omar',
    city: 'Karachi',
  },
  {
    quote: 'Our son fell ill on a Sunday. By dinner we had a slot for Monday morning.',
    name: 'Tehmina',
    city: 'Islamabad',
  },
];

function Quote({ quote, name, city, large = false }) {
  return (
    <figure>
      <span
        aria-hidden="true"
        className={cx(
          'heading-lg block h-[0.42em] leading-[0.8] text-teal-600 italic',
          large ? 'text-[8rem]' : 'text-[4.5rem]',
        )}
      >
        “
      </span>
      <blockquote
        className={cx(
          'mt-6 text-pretty',
          large
            ? 'heading-lg text-[clamp(1.625rem,1.2rem+1.9vw,2.5rem)] leading-[1.22] font-normal'
            : 'text-lg',
        )}
      >
        {quote}
      </blockquote>
      <figcaption className="mt-5 text-sm text-ink-600">
        <span className="font-semibold text-ink-900">{name}</span>, {city}
      </figcaption>
    </figure>
  );
}

export function Testimonials() {
  return (
    <section aria-labelledby="testimonials-title" className="py-16 lg:py-32">
      <div className="container-page">
        <h2 id="testimonials-title" className="sr-only">
          What patients say
        </h2>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-7">
            <Quote {...lead} large />
          </Reveal>
          <div className="grid gap-12 border-sand-200 sm:grid-cols-2 lg:col-span-4 lg:col-start-9 lg:grid-cols-1 lg:border-l lg:pl-12">
            {others.map((testimonial, index) => (
              <Reveal key={testimonial.name} delay={index * 0.12}>
                <Quote {...testimonial} />
              </Reveal>
            ))}
          </div>
        </div>
        <p className="mt-12 text-sm text-ink-600">
          These stories are illustrative and were written for this project.
        </p>
      </div>
    </section>
  );
}
