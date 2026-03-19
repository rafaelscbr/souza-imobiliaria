import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['#4fc3f7', '#66bb6a', '#ffa726', '#ab47bc', '#ef5350', '#ffee58'];

export default function PropertyTypeChart({ data }) {
  if (!data || data.length === 0) return null;

  return (
    <div className="bg-bg-secondary rounded-xl border border-border p-5">
      <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">🏠 Por Tipo</h3>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={80}
            paddingAngle={3}
            dataKey="value"
            nameKey="name"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8 }}
            itemStyle={{ color: '#e0e0ff' }}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: '#7a7aaa' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
