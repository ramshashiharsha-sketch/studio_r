export default function Loading() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-white" aria-busy="true" aria-label="Loading">
      <span className="h-px w-32 animate-pulse bg-navy/50" />
    </div>
  );
}
