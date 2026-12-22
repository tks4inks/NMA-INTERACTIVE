/** The task from the experiment: two striped pictures, one easier to see than the other. */
export function TwoPictures() {
  return (
    <figure className="two-pictures">
      <svg viewBox="0 0 300 130" role="img" aria-label="Two striped discs. The stripes on the left are faint. The stripes on the right are bold.">
        <defs>
          <pattern id="stripes" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="8" height="16" fill="currentColor" />
          </pattern>
        </defs>
        {[
          { x: 68, opacity: 0.22 },
          { x: 232, opacity: 0.95 },
        ].map(({ x, opacity }) => (
          <g key={x}>
            <circle cx={x} cy="65" r="58" fill="url(#stripes)" opacity={opacity} />
            <circle cx={x} cy="65" r="58" fill="none" stroke="currentColor" />
          </g>
        ))}
      </svg>
      <figcaption>
        In the real experiment, a mouse saw two pictures like these. It turned a wheel to choose the side with
        the stronger stripes.
      </figcaption>
    </figure>
  );
}
