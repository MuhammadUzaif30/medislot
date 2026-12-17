import { Button } from '../components/ui/Button.jsx';

export function NotFound() {
  return (
    <section className="container-page flex min-h-[80svh] flex-col items-start justify-center pt-28 pb-16">
      <p className="label text-teal-600">Page not found</p>
      <h1 className="heading-lg mt-4 max-w-[16ch] text-h1">
        There’s nothing booked at this address
      </h1>
      <p className="mt-5 max-w-[46ch] text-ink-600">
        The link may be old or mistyped. The home page will get you back on track.
      </p>
      <Button to="/" className="mt-8" data-testid="not-found-home">
        Go to the home page
      </Button>
    </section>
  );
}
