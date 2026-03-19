import { RATING_THRESHOLDS } from '../data/defaults';

export function calculateGoalScore(achieved, target, weight) {
  if (target <= 0) return { points: 0, maxPoints: weight, percentage: 0 };
  const ratio = Math.min(achieved / target, 1.0);
  return {
    points: ratio * weight,
    maxPoints: weight,
    percentage: Math.round(ratio * 100),
  };
}

export function calculateDailyScore(entries, goals) {
  const activeGoals = goals.filter(g => g.active);
  if (activeGoals.length === 0) return { totalPoints: 0, maxPoints: 0, percentage: 0, rating: getRating(0), breakdown: [] };

  const breakdown = activeGoals.map(goal => {
    const achieved = entries[goal.id] || 0;
    const score = calculateGoalScore(achieved, goal.target, goal.weight);
    return { ...goal, achieved, ...score };
  });

  const totalPoints = breakdown.reduce((sum, b) => sum + b.points, 0);
  const maxPoints = breakdown.reduce((sum, b) => sum + b.maxPoints, 0);
  const percentage = maxPoints > 0 ? Math.round((totalPoints / maxPoints) * 100) : 0;

  return { totalPoints, maxPoints, percentage, rating: getRating(percentage), breakdown };
}

export function calculatePeriodScore(dailyLogs, goals) {
  const days = Object.values(dailyLogs).filter(log => log.closed);
  if (days.length === 0) return { avgPercentage: 0, totalDays: 0, productiveDays: 0, rating: getRating(0) };

  const totalPct = days.reduce((sum, day) => sum + (day.score?.percentage || 0), 0);
  const avgPercentage = Math.round(totalPct / days.length);
  const productiveDays = days.filter(d => (d.score?.percentage || 0) >= 70).length;

  return {
    avgPercentage,
    totalDays: days.length,
    productiveDays,
    rating: getRating(avgPercentage),
  };
}

export function calculateWeeklyGoalsProgress(dailyLogs, weekDays, weeklyGoals) {
  const totals = {};
  weeklyGoals.forEach(g => { totals[g.id] = 0; });

  weekDays.forEach(dayKey => {
    const log = dailyLogs[dayKey];
    if (log?.weeklyEntries) {
      Object.entries(log.weeklyEntries).forEach(([id, val]) => {
        if (totals[id] !== undefined) totals[id] += val;
      });
    }
  });

  return weeklyGoals.filter(g => g.active).map(goal => ({
    ...goal,
    achieved: totals[goal.id] || 0,
    ...calculateGoalScore(totals[goal.id] || 0, goal.target, goal.weight),
  }));
}

export function calculateMonthlyGoalsProgress(dailyLogs, monthDays, monthlyGoals) {
  const totals = {};
  monthlyGoals.forEach(g => { totals[g.id] = 0; });

  monthDays.forEach(dayKey => {
    const log = dailyLogs[dayKey];
    if (log?.monthlyEntries) {
      Object.entries(log.monthlyEntries).forEach(([id, val]) => {
        if (totals[id] !== undefined) totals[id] += val;
      });
    }
  });

  return monthlyGoals.filter(g => g.active).map(goal => ({
    ...goal,
    achieved: totals[goal.id] || 0,
    ...calculateGoalScore(totals[goal.id] || 0, goal.target, goal.weight),
  }));
}

export function calculateStreak(dailyLogs) {
  const sortedDays = Object.keys(dailyLogs).sort().reverse();
  let streak = 0;
  for (const day of sortedDays) {
    const log = dailyLogs[day];
    if (log?.closed && (log.score?.percentage || 0) >= 70) {
      streak++;
    } else if (log?.closed) {
      break;
    }
  }
  return streak;
}

export function aggregateDailyEntries(dailyLogs, dayKeys, goals) {
  const totals = {};
  goals.forEach(g => { totals[g.id] = 0; });

  dayKeys.forEach(dayKey => {
    const log = dailyLogs[dayKey];
    if (log?.entries) {
      Object.entries(log.entries).forEach(([id, val]) => {
        if (totals[id] !== undefined) totals[id] += val;
      });
    }
  });

  return goals.filter(g => g.active).map(goal => {
    const achieved = totals[goal.id] || 0;
    const totalTarget = goal.target * dayKeys.length;
    return {
      ...goal,
      achieved,
      totalTarget,
      ...calculateGoalScore(achieved, totalTarget, goal.weight),
    };
  });
}

export function getRating(percentage) {
  return RATING_THRESHOLDS.find(t => percentage >= t.min) || RATING_THRESHOLDS[RATING_THRESHOLDS.length - 1];
}

export function getCompositeScore(dailyAvgPct, weeklyPct, monthlyPct) {
  return Math.round((dailyAvgPct * 0.4) + (weeklyPct * 0.3) + (monthlyPct * 0.3));
}
