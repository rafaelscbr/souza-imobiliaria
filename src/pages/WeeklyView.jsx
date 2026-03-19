import { useState, useMemo } from 'react';
import { useGoals } from '../contexts/GoalsContext';
import { useProduction } from '../contexts/ProductionContext';
import { getWeekRange, getDaysInRange, toDateKey, getWeekLabel, formatWeekday, formatDate } from '../utils/date';
import { calculatePeriodScore, calculateWeeklyGoalsProgress, aggregateDailyEntries, getRating } from '../services/scoring';
import { generateAnalysis } from '../services/analysis';
import MetricCard from '../components/ui/MetricCard';
import ProgressBar from '../components/ui/ProgressBar';
import InsightCard from '../components/ui/InsightCard';
import ScoreBadge from '../components/ui/ScoreBadge';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function WeeklyView() {
  const { goals } = useGoals();
  const { dailyLogs } = useProduction();
  const [weekOffset, setWeekOffset] = useState(0);

  const currentDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + weekOffset * 7);
    return d;
  }, [weekOffset]);

  const weekRange = getWeekRange(currentDate);
  const weekDays = getDaysInRange(weekRange.start, weekRange.end).map(d => toDateKey(d));
  const weekLabel = getWeekLabel(currentDate);

  const weekLogs = useMemo(() => {
    const logs = {};
    weekDays.forEach(d => { if (dailyLogs[d]) logs[d] = dailyLogs[d]; });
    return logs;
  }, [dailyLogs, weekDays]);

  const periodScore = calculatePeriodScore(weekLogs, goals.daily);
  const weeklyGoalsProgress = calculateWeeklyGoalsProgress(dailyLogs, weekDays, goals.weekly);
  const dailyTotals = aggregateDailyEntries(dailyLogs, weekDays, goals.daily);
  const analysis = generateAnalysis(dailyLogs, goals, currentDate);

  const closedDays = weekDays.filter(d => dailyLogs[d]?.closed).length;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-text-primary">📅 Resumo Semanal</h1>
        <div className="flex items-center gap-3">
          <button onClick={() => setWeekOffset(w => w - 1)} className="p-2 rounded-lg bg-bg-secondary border border-border hover:bg-bg-tertiary text-text-secondary">
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm text-text-primary font-medium min-w-[200px] text-center">{weekLabel}</span>
          <button onClick={() => setWeekOffset(w => w + 1)} className="p-2 rounded-lg bg-bg-secondary border border-border hover:bg-bg-tertiary text-text-secondary" disabled={weekOffset >= 0}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <MetricCard
          emoji={periodScore.rating.emoji}
          label="Score Semanal"
          value={`${periodScore.avgPercentage}%`}
          subValue={periodScore.rating.label}
          colorClass={periodScore.rating.color}
        />
        <MetricCard
          emoji="📊"
          label="Consistência"
          value={`${periodScore.productiveDays}/${closedDays || 0} dias`}
          subValue="produtivos (≥70%)"
          colorClass="accent-blue"
        />
        <MetricCard
          emoji="🎯"
          label="Metas Semanais"
          value={`${weeklyGoalsProgress.filter(g => g.percentage >= 100).length}/${weeklyGoalsProgress.length}`}
          subValue="metas batidas"
          colorClass="accent-purple"
        />
      </div>

      {/* Day by Day */}
      <div className="bg-bg-secondary rounded-xl border border-border p-5 mb-6">
        <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">Dia a dia</h3>
        <div className="grid grid-cols-5 lg:grid-cols-7 gap-3">
          {weekDays.map(dayKey => {
            const log = dailyLogs[dayKey];
            const pct = log?.score?.percentage || 0;
            const rating = getRating(pct);
            const d = new Date(dayKey + 'T12:00:00');
            return (
              <div key={dayKey} className={`text-center p-3 rounded-lg border ${log?.closed ? 'border-border bg-bg-tertiary/50' : 'border-border/30 bg-bg-primary/30'}`}>
                <div className="text-xs text-text-secondary capitalize">{formatWeekday(d)}</div>
                <div className="text-sm font-medium text-text-primary">{formatDate(d, 'dd/MM')}</div>
                {log?.closed ? (
                  <>
                    <div className="text-2xl mt-1">{rating.emoji}</div>
                    <div className={`text-sm font-bold text-${rating.color}`}>{pct}%</div>
                  </>
                ) : (
                  <div className="text-xl mt-1 opacity-30">—</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Weekly Totals */}
      <div className="bg-bg-secondary rounded-xl border border-border p-5 mb-6">
        <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">📊 Totais da Semana (Diários)</h3>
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

      {/* Weekly Goals */}
      {weeklyGoalsProgress.length > 0 && (
        <div className="bg-bg-secondary rounded-xl border border-border p-5 mb-6">
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">🎯 Metas Semanais</h3>
          <div className="space-y-3">
            {weeklyGoalsProgress.map(item => (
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
