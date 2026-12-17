/**
 * A line of display type that slides up from behind an invisible edge when its scene arrives, and
 * on upwards when it leaves. `.hero-mask` in index.css does the moving, from the scene's data-state.
 */
export function Masked({ delay = 0, className, children }) {
  return (
    <span className="hero-mask" style={{ '--delay': `${delay}ms` }}>
      <span className={className}>{children}</span>
    </span>
  );
}
