import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { getRating } from '../../services/scoring';

const COLORS = {
  'accent-green': '#66bb6a',
  'accent-blue': '#4fc3f7',
  'accent-orange': '#ffa726',
  'accent-red': '#ef5350',
};

export default function GoalBreakdownChart({ data }) {
  if (!data || data.length === 0) return null;

  const chartData = data.map(d => ({
    name: `${d.emoji} ${d.label}`,
    percentage: d.percentage,
    color: COLORS[getRating(d.percentage).color] || COLORS['accent-blue'],
  }));

  return (
    <div className="bg-bg-secondary rounded-xl border border-border p-5">
      <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">🎯 Metas vs Realizado</h3>
      <ResponsiveContainer width="100%" height={chartData.length * 45 + 20}>
        <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
          <XAxis type="number" domain={[0, 100]} tick={{ fill: '#7a7aaa', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="name" tick={{ fill: '#e0e0ff', fontSize: 12 }} axisLine={false} tickLine={false} width={180} />
          <Tooltip
            contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8 }}
            formatter={(val) => [`${val}%`, 'Progresso']}
          />
          <Bar dataKey="percentage" radius={[0, 6, 6, 0]} barSize={20}>
            {chartData.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
