import { Button } from '../ui/Button.jsx';
import { Reveal } from '../ui/Reveal.jsx';

export function CtaPanel() {
  return (
    <section aria-labelledby="cta-title" className="pb-16 lg:pb-32">
      <div className="container-page">
        <Reveal className="rounded-panel bg-sand-100 px-6 py-14 sm:px-12 lg:flex lg:items-end lg:justify-between lg:gap-12 lg:px-16 lg:py-20">
          <div>
            <h2 id="cta-title" className="heading-lg max-w-[14ch] text-h1">
              This week still has room for <em className="italic">you</em>
            </h2>
            <p className="mt-5 max-w-[42ch] text-balance text-ink-600">
              Every open slot for the next seven days is one tap away.
            </p>
          </div>
          <Button to="/doctors" data-testid="cta-book" className="mt-8 lg:mt-0">
            Find your doctor
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
