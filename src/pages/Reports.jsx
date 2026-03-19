import { useState, useMemo } from 'react';
import { useGoals } from '../contexts/GoalsContext';
import { useProduction } from '../contexts/ProductionContext';
import { useToast } from '../components/ui/Toast';
import { toDateKey, getDaysInRange, formatDate } from '../utils/date';
import { calculatePeriodScore, aggregateDailyEntries, calculateWeeklyGoalsProgress, calculateMonthlyGoalsProgress, getRating } from '../services/scoring';
import { formatNumber } from '../utils/format';
import MetricCard from '../components/ui/MetricCard';
import ProgressBar from '../components/ui/ProgressBar';
import ScoreTrendChart from '../components/charts/ScoreTrendChart';
import EmptyState from '../components/ui/EmptyState';

export default function Reports() {
  const { goals } = useGoals();
  const { dailyLogs } = useProduction();
  const { addToast } = useToast();

  const todayStr = toDateKey(new Date());
  const [startDate, setStartDate] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() - 14);
    return toDateKey(d);
  });
  const [endDate, setEndDate] = useState(todayStr);

  const setQuickRange = (days) => {
    const end = new Date();
    const start = new Date(); start.setDate(start.getDate() - days);
    setStartDate(toDateKey(start));
    setEndDate(toDateKey(end));
  };

  const setThisMonth = () => {
    const now = new Date();
    setStartDate(toDateKey(new Date(now.getFullYear(), now.getMonth(), 1)));
    setEndDate(todayStr);
  };

  const rangeDays = useMemo(() => {
    if (!startDate || !endDate) return [];
    return getDaysInRange(new Date(startDate + 'T12:00:00'), new Date(endDate + 'T12:00:00')).map(d => toDateKey(d));
  }, [startDate, endDate]);

  const rangeLogs = useMemo(() => {
    const logs = {};
    rangeDays.forEach(d => { if (dailyLogs[d]) logs[d] = dailyLogs[d]; });
    return logs;
  }, [dailyLogs, rangeDays]);

  const periodScore = calculatePeriodScore(rangeLogs, goals.daily);
  const dailyTotals = aggregateDailyEntries(dailyLogs, rangeDays, goals.daily);

  // Weekly totals in range
  const weeklyTotals = useMemo(() => {
    const totals = {};
    goals.weekly.forEach(g => { totals[g.id] = 0; });
    rangeDays.forEach(d => {
      const log = dailyLogs[d];
      if (log?.weeklyEntries) {
        Object.entries(log.weeklyEntries).forEach(([id, val]) => {
          if (totals[id] !== undefined) totals[id] += val;
        });
      }
    });
    return goals.weekly.filter(g => g.active).map(g => ({ ...g, achieved: totals[g.id] || 0 }));
  }, [dailyLogs, rangeDays, goals.weekly]);

  // Monthly totals in range
  const monthlyTotals = useMemo(() => {
    const totals = {};
    goals.monthly.forEach(g => { totals[g.id] = 0; });
    rangeDays.forEach(d => {
      const log = dailyLogs[d];
      if (log?.monthlyEntries) {
        Object.entries(log.monthlyEntries).forEach(([id, val]) => {
          if (totals[id] !== undefined) totals[id] += val;
        });
      }
    });
    return goals.monthly.filter(g => g.active).map(g => ({ ...g, achieved: totals[g.id] || 0 }));
  }, [dailyLogs, rangeDays, goals.monthly]);

  // Chart data
  const chartData = useMemo(() =>
    rangeDays.filter(d => dailyLogs[d]?.closed).map(d => dailyLogs[d]),
    [dailyLogs, rangeDays]
  );

  // Best/worst day
  const bestDay = chartData.reduce((best, d) => (!best || (d.score?.percentage || 0) > (best.score?.percentage || 0)) ? d : best, null);
  const worstDay = chartData.reduce((worst, d) => (!worst || (d.score?.percentage || 0) < (worst.score?.percentage || 0)) ? d : worst, null);

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-xl font-bold text-text-primary mb-6">📋 Relatórios</h1>

      {/* Period Selector */}
      <div className="bg-bg-secondary rounded-xl border border-border p-5 mb-6">
        <div className="flex items-end gap-4 flex-wrap">
          <div>
            <label className="block text-xs text-text-secondary mb-1">De</label>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1">Até</label>
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
          </div>
          <div className="flex gap-2">
            <button onClick={() => setQuickRange(7)} className="px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-xs text-text-secondary hover:text-text-primary">Última sem</button>
            <button onClick={() => setQuickRange(14)} className="px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-xs text-text-secondary hover:text-text-primary">Últimas 2 sem</button>
            <button onClick={setThisMonth} className="px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-xs text-text-secondary hover:text-text-primary">Este mês</button>
          </div>
        </div>
      </div>

      {chartData.length === 0 ? (
        <EmptyState emoji="📋" title="Sem dados no período" description="Nenhum dia foi fechado neste período. Lance sua produção e feche o dia para ver os relatórios." />
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <MetricCard
              emoji="📅"
              label="Período"
              value={`${rangeDays.length} dias`}
              subValue={`${periodScore.productiveDays} produtivos (${periodScore.totalDays > 0 ? Math.round(periodScore.productiveDays / periodScore.totalDays * 100) : 0}%)`}
              colorClass="accent-blue"
            />
            <MetricCard
              emoji="⭐"
              label="Score Médio"
              value={`${periodScore.avgPercentage}%`}
              subValue={periodScore.rating.label}
              colorClass={periodScore.rating.color}
            />
            <MetricCard
              emoji="🔥"
              label="Melhor Dia"
              value={bestDay ? `${bestDay.score?.percentage}%` : '—'}
              subValue={bestDay ? formatDate(bestDay.date) : '—'}
              colorClass="accent-green"
            />
            <MetricCard
              emoji="⚡"
              label="Pior Dia"
              value={worstDay ? `${worstDay.score?.percentage}%` : '—'}
              subValue={worstDay ? formatDate(worstDay.date) : '—'}
              colorClass="accent-orange"
            />
          </div>

          {/* Totals */}
          <div className="bg-bg-secondary rounded-xl border border-border p-5 mb-6">
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">📊 Totais do Período (Diários)</h3>
            <div className="space-y-3">
              {dailyTotals.map(item => (
                <div key={item.id} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                  <span className="flex items-center gap-2 text-sm text-text-primary">
                    <span className="text-lg">{item.emoji}</span> {item.label}
                  </span>
                  <span className="text-lg font-bold text-accent-blue">{formatNumber(item.achieved)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Weekly/Monthly totals */}
          {(weeklyTotals.length > 0 || monthlyTotals.length > 0) && (
            <div className="bg-bg-secondary rounded-xl border border-border p-5 mb-6">
              <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">🎯 Totais Semanais/Mensais no Período</h3>
              <div className="space-y-3">
                {weeklyTotals.map(item => (
                  <div key={item.id} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                    <span className="flex items-center gap-2 text-sm text-text-primary">
                      <span className="text-lg">{item.emoji}</span> {item.label}
                    </span>
                    <span className="text-lg font-bold text-accent-purple">{formatNumber(item.achieved)}</span>
                  </div>
                ))}
                {monthlyTotals.map(item => (
                  <div key={item.id} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                    <span className="flex items-center gap-2 text-sm text-text-primary">
                      <span className="text-lg">{item.emoji}</span> {item.label}
                    </span>
                    <span className="text-lg font-bold text-accent-green">{formatNumber(item.achieved)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Chart */}
          <ScoreTrendChart data={chartData} />
        </>
      )}
    </div>
  );
}
