export default function StatCard({ label, value, hint, tone = 'default' }) {
  const toneCls = {
    default: 'text-ink-900',
    good:    'text-emerald-700',
    warn:    'text-amber-700',
    bad:     'text-rose-700',
  }[tone];
  return (
    <div className="card p-4">
      <div className="text-xs font-medium uppercase tracking-wide text-ink-500">{label}</div>
      <div className={`mt-1 text-2xl font-semibold ${toneCls}`}>{value}</div>
      {hint && <div className="mt-1 text-xs text-ink-500">{hint}</div>}
    </div>
  );
}
