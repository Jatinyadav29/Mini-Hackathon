interface PitchMarkingsProps {
  className?: string;
}

/**
 * The halfway line and centre circle of a night pitch, very faint, fading out towards the top:
 * the hero stands on the pitch without the pitch competing with the cards.
 */
export default function PitchMarkings({ className }: PitchMarkingsProps) {
  return (
    <svg
      aria-hidden
      className={className}
      viewBox="0 0 1200 500"
      preserveAspectRatio="xMidYMax slice"
      fill="none"
      stroke="var(--pitch-line)"
      strokeWidth="2"
      opacity={0.6}
      style={{ maskImage: "linear-gradient(to top, black 10%, transparent 85%)" }}
    >
      <line x1="0" y1="420" x2="1200" y2="420" />
      <circle cx="600" cy="420" r="190" />
      <circle cx="600" cy="420" r="5" fill="var(--pitch-line)" />
    </svg>
  );
}
