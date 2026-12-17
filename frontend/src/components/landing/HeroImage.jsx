const WIDTHS = [960, 1600, 2560];

// The photos are 16:9 and must cover the viewport's height, hence 177vh on wide screens. Phones crop
// to a narrow strip, so they ask for less. index.html preloads the first image with the same values.
export const HERO_SIZES = '(max-width: 767px) 60vh, max(100vw, 177vh)';

const srcSet = (name, format) =>
  WIDTHS.map((width) => `/hero/${name}-${width}.${format} ${width}w`).join(', ');

export function HeroImage({
  name,
  alt = '',
  sizes = HERO_SIZES,
  priority = false,
  onLoad,
  ...props
}) {
  return (
    <picture className="contents">
      {/* Hidden so it can't take up a cell when the parent is a grid */}
      <source className="hidden" type="image/avif" srcSet={srcSet(name, 'avif')} sizes={sizes} />
      <img
        src={`/hero/${name}-1600.webp`}
        srcSet={srcSet(name, 'webp')}
        sizes={sizes}
        width={2560}
        height={1440}
        alt={alt}
        decoding="async"
        onLoad={onLoad}
        // React 18 only passes the lowercase attribute through
        {...(priority ? { fetchpriority: 'high' } : { loading: 'lazy' })}
        {...props}
      />
    </picture>
  );
}
