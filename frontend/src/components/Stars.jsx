export default function Stars({ value = 0, count }) {
  const full = Math.round(Number(value) || 0);
  return (
    <div className="flex items-center gap-1 text-sm" aria-label={`Rated ${(Number(value) || 0).toFixed(1)} out of 5`}>
      <span className="text-amber-500" aria-hidden="true">
        {'★'.repeat(full)}
        <span className="text-line">{'★'.repeat(5 - full)}</span>
      </span>
      {count !== undefined && <span className="text-xs text-muted">({count})</span>}
    </div>
  );
}
