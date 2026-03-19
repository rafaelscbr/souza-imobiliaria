import { useMemo } from 'react';
import { useProperties } from '../contexts/PropertiesContext';
import { PROPERTY_TYPES } from '../data/defaults';
import { formatCurrency, formatCurrencyShort, formatNumber } from '../utils/format';
import MetricCard from '../components/ui/MetricCard';
import PropertyTypeChart from '../components/charts/PropertyTypeChart';
import VGVChart from '../components/charts/VGVChart';
import EmptyState from '../components/ui/EmptyState';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function DashboardProperties() {
  const { properties } = useProperties();
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const active = properties.filter(p => p.status === 'ativo');
    const totalVGV = active.reduce((sum, p) => sum + (p.price || 0), 0);
    const avgVGV = active.length > 0 ? Math.round(totalVGV / active.length) : 0;
    const avgM2 = active.length > 0 ? Math.round(active.reduce((sum, p) => sum + (p.areaM2 || 0), 0) / active.length) : 0;

    const byType = PROPERTY_TYPES.map(t => ({
      name: `${t.emoji} ${t.label}`,
      value: active.filter(p => p.type === t.value).length,
    })).filter(d => d.value > 0);

    const byNeighborhood = {};
    active.forEach(p => {
      const key = p.neighborhood || 'Não informado';
      if (!byNeighborhood[key]) byNeighborhood[key] = { count: 0, vgv: 0 };
      byNeighborhood[key].count++;
      byNeighborhood[key].vgv += p.price || 0;
    });

    const neighborhoodData = Object.entries(byNeighborhood)
      .map(([name, data]) => ({ name, value: data.vgv, count: data.count }))
      .sort((a, b) => b.value - a.value);

    return { total: properties.length, active: active.length, totalVGV, avgVGV, avgM2, byType, neighborhoodData };
  }, [properties]);

  if (properties.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <button onClick={() => navigate('/imoveis')} className="flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary mb-4">
          <ArrowLeft size={16} /> Voltar para Imóveis
        </button>
        <EmptyState emoji="🏠" title="Sem imóveis cadastrados" description="Cadastre imóveis para ver o dashboard" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-text-primary">🏠 Dashboard de Imóveis</h1>
        <button onClick={() => navigate('/imoveis')} className="flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary">
          <ArrowLeft size={16} /> Voltar
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard emoji="🏠" label="Total Imóveis" value={stats.active} subValue={`${stats.total - stats.active} inativos`} colorClass="accent-blue" />
        <MetricCard emoji="💰" label="VGV Total" value={formatCurrencyShort(stats.totalVGV)} colorClass="accent-green" />
        <MetricCard emoji="💵" label="VGV Médio" value={formatCurrencyShort(stats.avgVGV)} colorClass="accent-purple" />
        <MetricCard emoji="📐" label="M² Médio" value={`${stats.avgM2}m²`} colorClass="accent-orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <PropertyTypeChart data={stats.byType} />
        <VGVChart data={stats.neighborhoodData} title="💰 VGV por Bairro" />
      </div>

      {stats.neighborhoodData.length > 0 && (
        <div className="bg-bg-secondary rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">📍 Distribuição por Bairro</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {stats.neighborhoodData.map(n => (
              <div key={n.name} className="p-3 bg-bg-tertiary/50 rounded-lg border border-border/50">
                <div className="text-sm font-medium text-text-primary">{n.name}</div>
                <div className="flex justify-between mt-1">
                  <span className="text-xs text-text-secondary">{n.count} {n.count === 1 ? 'imóvel' : 'imóveis'}</span>
                  <span className="text-xs font-medium text-accent-green">{formatCurrencyShort(n.value)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
