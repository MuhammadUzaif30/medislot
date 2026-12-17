import { Button } from '../ui/Button.jsx';

export function HeroCta({ cta, onPhoto = true }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Button to={cta.primary.to} variant="accent" data-testid="hero-book">
        {cta.primary.label}
      </Button>
      <Button
        to={cta.secondary.to}
        variant={onPhoto ? 'inverse' : 'secondary'}
        data-testid="hero-browse-specialities"
      >
        {cta.secondary.label}
      </Button>
    </div>
  );
}
