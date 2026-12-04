/** Shown by the route guards while the session is restored on page load. */
export default function SessionSplash() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center" role="status">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-blue-500 motion-reduce:animate-none" />
      <span className="sr-only">Loading your session…</span>
    </div>
  );
}
