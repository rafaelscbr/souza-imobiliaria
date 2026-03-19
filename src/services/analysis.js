import { getWeekRange, getDaysInRange, toDateKey, getDayOfMonth, getDaysInMonth } from '../utils/date';
import { calculateDailyScore, calculateStreak } from './scoring';

export function generateAnalysis(dailyLogs, goals, currentDate = new Date()) {
  const insights = [];
  const dateKey = toDateKey(currentDate);

  const streak = calculateStreak(dailyLogs);
  if (streak >= 5) {
    insights.push({ type: 'success', emoji: '🏆', text: `Você está numa sequência de ${streak} dias produtivos! Continue assim!` });
  } else if (streak >= 3) {
    insights.push({ type: 'success', emoji: '🔥', text: `Sequência de ${streak} dias produtivos! Mantenha o ritmo!` });
  }

  // Consistency check - last 7 days
  const last7 = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(currentDate);
    d.setDate(d.getDate() - i);
    const key = toDateKey(d);
    if (dailyLogs[key]?.closed) last7.push(dailyLogs[key]);
  }

  if (last7.length >= 3) {
    const productiveDays = last7.filter(d => (d.score?.percentage || 0) >= 70).length;
    if (productiveDays < Math.ceil(last7.length / 2)) {
      insights.push({ type: 'warning', emoji: '⚠️', text: `Sua consistência está baixa. Apenas ${productiveDays} dos últimos ${last7.length} dias foram produtivos.` });
    } else if (productiveDays >= last7.length - 1) {
      insights.push({ type: 'success', emoji: '✅', text: `Excelente consistência! ${productiveDays} de ${last7.length} dias produtivos.` });
    }
  }

  // Weakest and strongest daily goals
  const todayLog = dailyLogs[dateKey];
  if (todayLog?.closed && todayLog.score?.breakdown) {
    const sorted = [...todayLog.score.breakdown].sort((a, b) => a.percentage - b.percentage);
    const weakest = sorted[0];
    const strongest = sorted[sorted.length - 1];

    if (weakest && weakest.percentage < 70) {
      insights.push({ type: 'tip', emoji: '💡', text: `Sua maior oportunidade é em ${weakest.emoji} ${weakest.label} (${weakest.percentage}% da meta). Foque nisso amanhã!` });
    }
    if (strongest && strongest.percentage >= 90) {
      insights.push({ type: 'success', emoji: '💪', text: `Arrasou em ${strongest.emoji} ${strongest.label} (${strongest.percentage}%)!` });
    }
  }

  // Weekly/Monthly pace check
  const dayOfMonth = getDayOfMonth(currentDate);
  const totalDaysInMonth = getDaysInMonth(currentDate);
  const monthProgress = dayOfMonth / totalDaysInMonth;

  const monthlyGoals = goals.monthly?.filter(g => g.active) || [];
  monthlyGoals.forEach(goal => {
    let achieved = 0;
    Object.values(dailyLogs).forEach(log => {
      const logDate = new Date(log.date);
      if (logDate.getMonth() === currentDate.getMonth() && logDate.getFullYear() === currentDate.getFullYear()) {
        achieved += (log.monthlyEntries?.[goal.id] || 0);
      }
    });

    const expectedProgress = goal.target * monthProgress;
    if (achieved < expectedProgress * 0.7) {
      const remaining = goal.target - achieved;
      const daysLeft = totalDaysInMonth - dayOfMonth;
      insights.push({ type: 'warning', emoji: '⚠️', text: `Faltam ${daysLeft} dias e você precisa de mais ${remaining} ${goal.label.toLowerCase()}. Acelere!` });
    } else if (achieved >= goal.target) {
      insights.push({ type: 'success', emoji: '🏆', text: `Meta mensal de ${goal.label} batida! Parabéns!` });
    }
  });

  // Trend detection - compare this week vs last week averages
  const thisWeek = getWeekRange(currentDate);
  const lastWeekStart = new Date(thisWeek.start);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);
  const lastWeekEnd = new Date(thisWeek.start);
  lastWeekEnd.setDate(lastWeekEnd.getDate() - 1);

  const thisWeekDays = getDaysInRange(thisWeek.start, currentDate).map(d => toDateKey(d));
  const lastWeekDays = getDaysInRange(lastWeekStart, lastWeekEnd).map(d => toDateKey(d));

  const dailyGoals = goals.daily?.filter(g => g.active) || [];
  dailyGoals.forEach(goal => {
    const thisWeekTotal = thisWeekDays.reduce((sum, d) => sum + (dailyLogs[d]?.entries?.[goal.id] || 0), 0);
    const lastWeekTotal = lastWeekDays.reduce((sum, d) => sum + (dailyLogs[d]?.entries?.[goal.id] || 0), 0);

    const thisWeekClosed = thisWeekDays.filter(d => dailyLogs[d]?.closed).length;
    const lastWeekClosed = lastWeekDays.filter(d => dailyLogs[d]?.closed).length;

    if (lastWeekClosed >= 3 && thisWeekClosed >= 2) {
      const thisAvg = thisWeekTotal / thisWeekClosed;
      const lastAvg = lastWeekTotal / lastWeekClosed;
      if (lastAvg > 0 && thisAvg < lastAvg * 0.8) {
        const dropPct = Math.round((1 - thisAvg / lastAvg) * 100);
        insights.push({ type: 'warning', emoji: '📉', text: `${goal.emoji} ${goal.label} caiu ${dropPct}% em relação à semana passada.` });
      }
    }
  });

  if (insights.length === 0) {
    insights.push({ type: 'tip', emoji: '📊', text: 'Continue lançando sua produção diária para receber análises mais detalhadas!' });
  }

  const overallPct = last7.length > 0
    ? Math.round(last7.reduce((s, d) => s + (d.score?.percentage || 0), 0) / last7.length)
    : 0;

  return {
    insights,
    streak,
    overallPercentage: overallPct,
  };
}
