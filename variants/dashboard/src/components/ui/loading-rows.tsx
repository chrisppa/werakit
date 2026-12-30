/** Holds the space of a list while it loads. */
export function LoadingRows({
  label,
  rows = 5,
}: {
  label: string;
  rows?: number;
}) {
  return (
    <div>
      <p role="status" className="sr-only">
        {label}
      </p>
      <div aria-hidden className="motion-safe:animate-pulse">
        {Array.from({ length: rows }, (_, row) => (
          <div key={row} className="border-b border-line py-4">
            <div className="h-6 w-3/5 rounded-control bg-surface" />
          </div>
        ))}
      </div>
    </div>
  );
}
