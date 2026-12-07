/** The volt "C" armband on the captain's pitch card, as in the builder (PitchSlotCard). */
export default function CaptainChip() {
  return (
    <span
      role="img"
      aria-label="Captain"
      title="Captain"
      className="absolute top-1/2 -left-2 z-10 flex size-5 -translate-y-1/2 items-center justify-center bg-volt font-display text-[0.8125rem] leading-none font-extrabold text-volt-fg italic shadow-e2 [--cut:5px] chamfer sm:size-6 sm:text-sm"
    >
      C
    </span>
  );
}
