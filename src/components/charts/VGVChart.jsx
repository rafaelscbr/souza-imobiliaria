import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrencyShort } from '../../utils/format';

export default function VGVChart({ data, title = '💰 VGV por Região' }) {
  if (!data || data.length === 0) return null;

  return (
    <div className="bg-bg-secondary rounded-xl border border-border p-5">
      <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={data.length * 40 + 40}>
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 20 }}>
          <XAxis type="number" tick={{ fill: '#7a7aaa', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={formatCurrencyShort} />
          <YAxis type="category" dataKey="name" tick={{ fill: '#e0e0ff', fontSize: 12 }} axisLine={false} tickLine={false} width={120} />
          <Tooltip
            contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8 }}
            formatter={(val) => [formatCurrencyShort(val), 'VGV']}
          />
          <Bar dataKey="value" fill="#ab47bc" radius={[0, 6, 6, 0]} barSize={20} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
