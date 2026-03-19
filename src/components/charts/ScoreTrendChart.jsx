import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { formatDate } from '../../utils/date';

export default function ScoreTrendChart({ data }) {
  if (!data || data.length === 0) return null;

  const chartData = data.map(d => ({
    date: formatDate(d.date, 'dd/MM'),
    score: d.score?.percentage || 0,
    fullDate: d.date,
  }));

  return (
    <div className="bg-bg-secondary rounded-xl border border-border p-5">
      <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">📈 Tendência de Score</h3>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={chartData}>
          <XAxis dataKey="date" tick={{ fill: '#7a7aaa', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 100]} tick={{ fill: '#7a7aaa', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8 }}
            labelStyle={{ color: '#e0e0ff' }}
            itemStyle={{ color: '#4fc3f7' }}
            formatter={(val) => [`${val}%`, 'Score']}
          />
          <ReferenceLine y={70} stroke="#66bb6a" strokeDasharray="3 3" strokeOpacity={0.5} />
          <Line type="monotone" dataKey="score" stroke="#4fc3f7" strokeWidth={2.5} dot={{ r: 3, fill: '#4fc3f7' }} activeDot={{ r: 5, fill: '#667eea' }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
