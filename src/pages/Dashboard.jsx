import { useMemo } from 'react';
import { useGoals } from '../contexts/GoalsContext';
import { useProduction } from '../contexts/ProductionContext';
import { today, toDateKey, getWeekRange, getMonthRange, getDaysInRange } from '../utils/date';
import { calculateDailyScore, calculatePeriodScore, calculateWeeklyGoalsProgress, calculateMonthlyGoalsProgress, calculateStreak, getCompositeScore } from '../services/scoring';
import { generateAnalysis } from '../services/analysis';
import MetricCard from '../components/ui/MetricCard';
import InsightCard from '../components/ui/InsightCard';
import ScoreTrendChart from '../components/charts/ScoreTrendChart';
import GoalBreakdownChart from '../components/charts/GoalBreakdownChart';

export default function Dashboard() {
  const { goals } = useGoals();
  const { dailyLogs } = useProduction();

  const todayKey = today();
  const todayLog = dailyLogs[todayKey];

  // Today score
  const todayScore = todayLog?.score?.percentage || 0;
  const todayRating = todayLog?.score?.rating || { emoji: '—', label: 'Sem dados', color: 'accent-blue' };

  // Week
  const weekRange = getWeekRange(new Date());
  const weekDays = getDaysInRange(weekRange.start, weekRange.end).map(d => toDateKey(d));
  const weekLogs = useMemo(() => {
    const logs = {};
    weekDays.forEach(d => { if (dailyLogs[d]) logs[d] = dailyLogs[d]; });
    return logs;
  }, [dailyLogs, weekDays]);
  const weekScore = calculatePeriodScore(weekLogs, goals.daily);

  // Month
  const monthRange = getMonthRange(new Date());
  const monthDays = getDaysInRange(monthRange.start, monthRange.end).map(d => toDateKey(d));
  const monthLogs = useMemo(() => {
    const logs = {};
    monthDays.forEach(d => { if (dailyLogs[d]) logs[d] = dailyLogs[d]; });
    return logs;
  }, [dailyLogs, monthDays]);
  const monthScore = calculatePeriodScore(monthLogs, goals.daily);

  // Streak
  const streak = calculateStreak(dailyLogs);

  // Last 30 days for chart
  const last30 = useMemo(() => {
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = toDateKey(d);
      if (dailyLogs[key]?.closed) {
        days.push(dailyLogs[key]);
      }
    }
    return days;
  }, [dailyLogs]);

  // Today's breakdown for bar chart
  const todayBreakdown = todayLog?.score?.breakdown || [];

  // Analysis
  const analysis = generateAnalysis(dailyLogs, goals, new Date());

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-xl font-bold text-text-primary mb-6">📊 Dashboard</h1>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          emoji={todayLog?.closed ? todayRating.emoji : '📝'}
          label="Hoje"
          value={todayLog?.closed ? `${todayScore}%` : 'Pendente'}
          subValue={todayLog?.closed ? todayRating.label : 'Lançar produção'}
          colorClass={todayLog?.closed ? todayRating.color : 'text-secondary'}
        />
        <MetricCard
          emoji={weekScore.rating.emoji}
          label="Semana"
          value={`${weekScore.avgPercentage}%`}
          subValue={weekScore.rating.label}
          colorClass={weekScore.rating.color}
        />
        <MetricCard
          emoji={monthScore.rating.emoji}
          label="Mês"
          value={`${monthScore.avgPercentage}%`}
          subValue={monthScore.rating.label}
          colorClass={monthScore.rating.color}
        />
        <MetricCard
          emoji="⚡"
          label="Streak"
          value={`${streak} dias`}
          subValue={streak >= 5 ? '🔥🔥🔥 Incrível!' : streak >= 3 ? '🔥🔥 Bom!' : '🔥 Continue!'}
          colorClass="accent-orange"
        />
      </div>

      {/* Charts + Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-6">
        <div className="lg:col-span-3 space-y-6">
          <ScoreTrendChart data={last30} />
          {todayBreakdown.length > 0 && <GoalBreakdownChart data={todayBreakdown} />}
        </div>
        <div className="lg:col-span-2">
          <InsightCard insights={analysis.insights} />
        </div>
      </div>
    </div>
  );
}
