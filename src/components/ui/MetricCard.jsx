export default function MetricCard({ emoji, label, value, subValue, colorClass = 'accent-blue' }) {
  return (
    <div className="bg-bg-secondary rounded-xl border border-border p-5 hover:border-border/80 transition-colors">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xl">{emoji}</span>
        <span className="text-xs text-text-secondary uppercase tracking-wide">{label}</span>
      </div>
      <div className={`text-2xl font-bold text-${colorClass}`}>{value}</div>
      {subValue && <div className="text-sm text-text-secondary mt-1">{subValue}</div>}
    </div>
  );
}
