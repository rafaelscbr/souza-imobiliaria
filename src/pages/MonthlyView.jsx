import { useState, useMemo } from 'react';
import { useGoals } from '../contexts/GoalsContext';
import { useProduction } from '../contexts/ProductionContext';
import { getMonthRange, getDaysInRange, toDateKey, getMonthName, getWeekRange, getWeekNumber } from '../utils/date';
import { calculatePeriodScore, calculateMonthlyGoalsProgress, aggregateDailyEntries, calculateStreak, getRating } from '../services/scoring';
import { generateAnalysis } from '../services/analysis';
import MetricCard from '../components/ui/MetricCard';
import ProgressBar from '../components/ui/ProgressBar';
import InsightCard from '../components/ui/InsightCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function MonthlyView() {
  const { goals } = useGoals();
  const { dailyLogs } = useProduction();
  const [monthOffset, setMonthOffset] = useState(0);

  const currentDate = useMemo(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + monthOffset);
    return d;
  }, [monthOffset]);

  const monthRange = getMonthRange(currentDate);
  const monthDays = getDaysInRange(monthRange.start, monthRange.end).map(d => toDateKey(d));
  const monthName = getMonthName(currentDate);

  const monthLogs = useMemo(() => {
    const logs = {};
    monthDays.forEach(d => { if (dailyLogs[d]) logs[d] = dailyLogs[d]; });
    return logs;
  }, [dailyLogs, monthDays]);

  const periodScore = calculatePeriodScore(monthLogs, goals.daily);
  const monthlyGoalsProgress = calculateMonthlyGoalsProgress(dailyLogs, monthDays, goals.monthly);
  const dailyTotals = aggregateDailyEntries(dailyLogs, monthDays, goals.daily);
  const streak = calculateStreak(dailyLogs);
  const analysis = generateAnalysis(dailyLogs, goals, currentDate);

  // Group by weeks
  const weeklyScores = useMemo(() => {
    const weeks = new Map();
    monthDays.forEach(dayKey => {
      const d = new Date(dayKey + 'T12:00:00');
      const weekNum = getWeekNumber(d);
      if (!weeks.has(weekNum)) weeks.set(weekNum, []);
      weeks.get(weekNum).push(dayKey);
    });
    return Array.from(weeks.entries()).map(([weekNum, days]) => {
      const logs = {};
      days.forEach(d => { if (dailyLogs[d]) logs[d] = dailyLogs[d]; });
      const score = calculatePeriodScore(logs, goals.daily);
      return { weekNum, days, score };
    });
  }, [monthDays, dailyLogs, goals.daily]);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-text-primary">📈 Resumo Mensal</h1>
        <div className="flex items-center gap-3">
          <button onClick={() => setMonthOffset(m => m - 1)} className="p-2 rounded-lg bg-bg-secondary border border-border hover:bg-bg-tertiary text-text-secondary">
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm text-text-primary font-medium min-w-[160px] text-center capitalize">{monthName}</span>
          <button onClick={() => setMonthOffset(m => m + 1)} className="p-2 rounded-lg bg-bg-secondary border border-border hover:bg-bg-tertiary text-text-secondary" disabled={monthOffset >= 0}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          emoji={periodScore.rating.emoji}
          label="Score Mensal"
          value={`${periodScore.avgPercentage}%`}
          subValue={periodScore.rating.label}
          colorClass={periodScore.rating.color}
        />
        <MetricCard
          emoji="📅"
          label="Dias Produtivos"
          value={`${periodScore.productiveDays}/${periodScore.totalDays}`}
          subValue={periodScore.totalDays > 0 ? `${Math.round(periodScore.productiveDays / periodScore.totalDays * 100)}%` : '—'}
          colorClass="accent-blue"
        />
        <MetricCard
          emoji="🏆"
          label="Vendas"
          value={`${monthlyGoalsProgress.find(g => g.id === 'sales')?.achieved || 0}/${goals.monthly.find(g => g.id === 'sales')?.target || 2}`}
          subValue={`${monthlyGoalsProgress.find(g => g.id === 'sales')?.percentage || 0}%`}
          colorClass="accent-purple"
        />
        <MetricCard
          emoji="⚡"
          label="Melhor Streak"
          value={`${streak} dias`}
          subValue={streak >= 5 ? '🔥🔥🔥' : streak >= 3 ? '🔥🔥' : '🔥'}
          colorClass="accent-orange"
        />
      </div>

      {/* Weekly Breakdown */}
      <div className="bg-bg-secondary rounded-xl border border-border p-5 mb-6">
        <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">📊 Score por Semana</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {weeklyScores.map(({ weekNum, score }) => {
            const rating = getRating(score.avgPercentage);
            return (
              <div key={weekNum} className="text-center p-4 rounded-lg bg-bg-tertiary/50 border border-border/50">
                <div className="text-xs text-text-secondary">Sem {weekNum}</div>
                <div className="text-2xl mt-1">{rating.emoji}</div>
                <div className={`text-lg font-bold text-${rating.color}`}>{score.avgPercentage}%</div>
                <div className="text-xs text-text-secondary">{score.productiveDays}/{score.totalDays} dias</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Monthly Totals */}
      <div className="bg-bg-secondary rounded-xl border border-border p-5 mb-6">
        <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">📊 Acumulado do Mês</h3>
        <div className="space-y-3">
          {dailyTotals.map(item => (
            <ProgressBar
              key={item.id}
              emoji={item.emoji}
              label={item.label}
              achieved={item.achieved}
              target={item.totalTarget}
              percentage={item.percentage}
            />
          ))}
        </div>
      </div>

      {/* Monthly Goals */}
      {monthlyGoalsProgress.length > 0 && (
        <div className="bg-bg-secondary rounded-xl border border-border p-5 mb-6">
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">🎯 Metas Mensais</h3>
          <div className="space-y-3">
            {monthlyGoalsProgress.map(item => (
              <ProgressBar
                key={item.id}
                emoji={item.emoji}
                label={item.label}
                achieved={item.achieved}
                target={item.target}
                percentage={item.percentage}
              />
            ))}
          </div>
        </div>
      )}

      {/* Analysis */}
      <InsightCard insights={analysis.insights} />
    </div>
  );
}
