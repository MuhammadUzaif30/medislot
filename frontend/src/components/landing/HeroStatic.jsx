import { cx } from '../../lib/cx.js';
import { Emphasis } from './Emphasis.jsx';
import { HeroCta } from './HeroCta.jsx';
import { HeroImage } from './HeroImage.jsx';
import { HeroScrim } from './HeroScrim.jsx';
import { HERO_SCENES } from './hero-scenes.js';

const [welcome, ...rest] = HERO_SCENES;
const { cta } = HERO_SCENES.at(-1);

/** The same story without motion: one still photo, then the other scenes as ordinary sections. */
export function HeroStatic() {
  return (
    <>
      <section
        id="hero"
        aria-label="Introduction"
        data-testid="hero-static"
        className="on-dark relative flex min-h-svh overflow-hidden bg-teal-950"
      >
        <HeroImage
          name={welcome.image}
          priority
          className="absolute inset-0 size-full object-cover object-[68%_62%] md:object-[65%_60%]"
        />
        <div aria-hidden="true">
          <HeroScrim align={welcome.align} valign={welcome.valign} />
        </div>
        <div className="container-page relative pt-28 pb-16 lg:pt-32">
          <p className="label mb-5 text-sand-50">{welcome.eyebrow}</p>
          <h1 className="heading-lg text-hero tracking-[-0.03em] text-sand-50">{welcome.title}</h1>
          <p className="mt-6 mb-8 max-w-[34ch] text-lg text-sand-100">
            <Emphasis text={welcome.body} />
          </p>
          <HeroCta cta={cta} />
        </div>
      </section>

      <div className="container-page grid gap-16 py-16 lg:gap-24 lg:py-24">
        {rest.map((scene, index) => (
          <section key={scene.id} className="grid items-center gap-8 md:grid-cols-12 md:gap-12">
            <HeroImage
              name={scene.image}
              sizes="(max-width: 767px) 100vw, 58vw"
              style={{ objectPosition: `${scene.focus.x * 100}% ${scene.focus.y * 100}%` }}
              className="aspect-3/2 w-full rounded-panel object-cover md:col-span-7"
            />
            <div className={cx('md:col-span-5', index % 2 === 1 && 'md:-order-1')}>
              <h2 className="heading-lg text-h2">{scene.title}</h2>
              {scene.body && <p className="mt-4 max-w-[42ch] text-ink-600">{scene.body}</p>}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
