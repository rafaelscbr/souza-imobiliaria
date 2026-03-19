import { getRating } from '../../services/scoring';

const barColors = {
  'accent-green': 'bg-accent-green',
  'accent-blue': 'bg-accent-blue',
  'accent-orange': 'bg-accent-orange',
  'accent-red': 'bg-accent-red',
};

export default function ProgressBar({ percentage, label, achieved, target, emoji }) {
  const rating = getRating(percentage);
  const barColor = barColors[rating.color] || 'bg-accent-blue';
  const width = Math.min(percentage, 100);

  return (
    <div className="flex items-center gap-3">
      {emoji && <span className="text-lg w-7 text-center">{emoji}</span>}
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm text-text-primary truncate">{label}</span>
          <span className="text-sm text-text-secondary ml-2 whitespace-nowrap">
            {achieved}/{target} <span className="ml-1">{rating.emoji} {percentage}%</span>
          </span>
        </div>
        <div className="h-2.5 bg-bg-tertiary rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${barColor}`}
            style={{ width: `${width}%` }}
          />
        </div>
      </div>
    </div>
  );
}
