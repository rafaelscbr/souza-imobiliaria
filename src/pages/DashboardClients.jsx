import { useMemo } from 'react';
import { useClients } from '../contexts/ClientsContext';
import { CLIENT_TYPES } from '../data/defaults';
import MetricCard from '../components/ui/MetricCard';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useNavigate } from 'react-router-dom';
import EmptyState from '../components/ui/EmptyState';
import { ArrowLeft } from 'lucide-react';

const COLORS = ['#4fc3f7', '#ffa726', '#66bb6a', '#ab47bc'];

export default function DashboardClients() {
  const { clients } = useClients();
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const buyers = clients.filter(c => c.classification === 'comprador').length;
    const sellers = clients.filter(c => c.classification === 'vendedor').length;
    const investors = clients.filter(c => c.isInvestor).length;

    const byType = CLIENT_TYPES.map(t => ({
      name: `${t.emoji} ${t.label}`,
      value: clients.filter(c => c.classification === t.value).length,
    })).filter(d => d.value > 0);

    const bySrc = {};
    clients.forEach(c => {
      const src = c.source || 'Não informado';
      bySrc[src] = (bySrc[src] || 0) + 1;
    });
    const bySource = Object.entries(bySrc).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);

    return { total: clients.length, buyers, sellers, investors, byType, bySource };
  }, [clients]);

  if (clients.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <button onClick={() => navigate('/clientes')} className="flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary mb-4">
          <ArrowLeft size={16} /> Voltar para Clientes
        </button>
        <EmptyState emoji="👥" title="Sem clientes cadastrados" description="Cadastre clientes para ver o dashboard" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-text-primary">👥 Dashboard de Clientes</h1>
        <button onClick={() => navigate('/clientes')} className="flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary">
          <ArrowLeft size={16} /> Voltar
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard emoji="👥" label="Total" value={stats.total} colorClass="accent-blue" />
        <MetricCard emoji="🛒" label="Compradores" value={stats.buyers} colorClass="accent-green" />
        <MetricCard emoji="🏷️" label="Vendedores" value={stats.sellers} colorClass="accent-orange" />
        <MetricCard emoji="💰" label="Investidores" value={stats.investors} colorClass="accent-purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {stats.byType.length > 0 && (
          <div className="bg-bg-secondary rounded-xl border border-border p-5">
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">📊 Por Tipo</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={stats.byType} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {stats.byType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {stats.bySource.length > 0 && (
          <div className="bg-bg-secondary rounded-xl border border-border p-5">
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">📍 Por Origem</h3>
            <div className="space-y-3">
              {stats.bySource.slice(0, 8).map(s => (
                <div key={s.name} className="flex items-center justify-between">
                  <span className="text-sm text-text-primary">{s.name}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-bg-tertiary rounded-full overflow-hidden">
                      <div className="h-full bg-accent-blue rounded-full" style={{ width: `${(s.value / stats.total * 100)}%` }} />
                    </div>
                    <span className="text-sm font-medium text-accent-blue w-8 text-right">{s.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
