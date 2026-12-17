import { HeroImage } from '../landing/HeroImage.jsx';

/** Form on one side, the hospital entrance on the other. The photo sits on top on phones. */
export function AuthLayout({ title, intro, children, footer }) {
  return (
    <div className="grid pt-16 md:min-h-svh md:grid-cols-2 lg:pt-18">
      <div className="relative h-44 overflow-hidden bg-sand-100 sm:h-56 md:order-last md:h-auto">
        <HeroImage
          name="angle-4"
          sizes="(max-width: 767px) 100vw, max(50vw, 177vh)"
          className="absolute inset-0 size-full object-cover object-[45%_62%] md:object-[45%_55%]"
        />
      </div>
      <div className="flex justify-center px-6 py-12 md:items-center lg:px-12 lg:py-16">
        <div className="w-full max-w-md">
          <h1 className="heading-lg text-h1">{title}</h1>
          <p className="mt-4 text-ink-600">{intro}</p>
          {children}
          <p className="mt-8 border-t border-sand-200 pt-6 text-ink-600">{footer}</p>
        </div>
      </div>
    </div>
  );
}
