/**
 * The TRIPSTER logotype.
 *
 * Set in the display face and locked to the viewBox with `textLength`, so it
 * occupies exactly the same space before and after the webfont arrives — the
 * mark never reflows the header.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 336 40" className={className} role="img" aria-label="TRIPSTER">
      <text
        x="0"
        y="33"
        textLength="336"
        lengthAdjust="spacingAndGlyphs"
        fontFamily="var(--font-display), 'Arial Narrow', sans-serif"
        fontSize="40"
        fontWeight="700"
        fill="currentColor"
      >
        TRIPSTER
      </text>
    </svg>
  );
}
