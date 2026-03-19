const typeStyles = {
  success: 'border-accent-green/30 bg-accent-green/5',
  warning: 'border-accent-orange/30 bg-accent-orange/5',
  tip: 'border-accent-blue/30 bg-accent-blue/5',
};

export default function InsightCard({ insights, title = '💡 Análise Inteligente' }) {
  if (!insights || insights.length === 0) return null;

  return (
    <div className="bg-bg-secondary rounded-xl border border-border p-5">
      <h3 className="text-sm font-semibold text-text-primary mb-4">{title}</h3>
      <div className="space-y-3">
        {insights.map((insight, i) => (
          <div
            key={i}
            className={`flex items-start gap-3 p-3 rounded-lg border ${typeStyles[insight.type] || typeStyles.tip}`}
          >
            <span className="text-lg mt-0.5">{insight.emoji}</span>
            <p className="text-sm text-text-primary leading-relaxed">{insight.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
