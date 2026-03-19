import { getRating } from '../../services/scoring';

const colorMap = {
  'accent-green': 'bg-accent-green/20 text-accent-green border-accent-green/30',
  'accent-blue': 'bg-accent-blue/20 text-accent-blue border-accent-blue/30',
  'accent-orange': 'bg-accent-orange/20 text-accent-orange border-accent-orange/30',
  'accent-red': 'bg-accent-red/20 text-accent-red border-accent-red/30',
};

export default function ScoreBadge({ percentage, size = 'md' }) {
  const rating = getRating(percentage);
  const classes = colorMap[rating.color] || colorMap['accent-blue'];
  const sizeClasses = size === 'lg' ? 'px-4 py-2 text-base' : 'px-2.5 py-1 text-sm';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${classes} ${sizeClasses}`}>
      <span>{rating.emoji}</span>
      <span>{percentage}%</span>
      <span className="hidden sm:inline">- {rating.label}</span>
    </span>
  );
}
