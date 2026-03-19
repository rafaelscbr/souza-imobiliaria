import { useState, useMemo, useEffect, useCallback } from 'react';
import { useGoals } from '../contexts/GoalsContext';
import { useProduction } from '../contexts/ProductionContext';
import { useToast } from '../components/ui/Toast';
import { calculateDailyScore, calculateWeeklyGoalsProgress, calculateMonthlyGoalsProgress } from '../services/scoring';
import { today, toDateKey, getWeekRange, getMonthRange, getDaysInRange, formatDate } from '../utils/date';
import Modal from '../components/ui/Modal';
import ProgressBar from '../components/ui/ProgressBar';
import ScoreBadge from '../components/ui/ScoreBadge';

function getDraftKey(dateKey) {
  return `icorretor_draft_${dateKey}`;
}

function loadDraft(dateKey) {
  try {
    const raw = localStorage.getItem(getDraftKey(dateKey));
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function saveDraft(dateKey, data) {
  localStorage.setItem(getDraftKey(dateKey), JSON.stringify(data));
}

function clearDraft(dateKey) {
  localStorage.removeItem(getDraftKey(dateKey));
}

export default function DailyLog() {
  const { goals } = useGoals();
  const { dailyLogs, saveDailyLog, getDailyLog } = useProduction();
  const { addToast } = useToast();

  const [selectedDate, setSelectedDate] = useState(today());
  const existingLog = getDailyLog(selectedDate);

  const initEntries = useCallback((date) => {
    const log = getDailyLog(date);
    const draft = loadDraft(date);
    const source = log?.closed ? log : draft || log;
    const e = {};
    goals.daily.forEach(g => { e[g.id] = source?.entries?.[g.id] || 0; });
    return e;
  }, [goals.daily, getDailyLog]);

  const initWeeklyEntries = useCallback((date) => {
    const log = getDailyLog(date);
    const draft = loadDraft(date);
    const source = log?.closed ? log : draft || log;
    const e = {};
    goals.weekly.forEach(g => { e[g.id] = source?.weeklyEntries?.[g.id] || 0; });
    return e;
  }, [goals.weekly, getDailyLog]);

  const initMonthlyEntries = useCallback((date) => {
    const log = getDailyLog(date);
    const draft = loadDraft(date);
    const source = log?.closed ? log : draft || log;
    const e = {};
    goals.monthly.forEach(g => { e[g.id] = source?.monthlyEntries?.[g.id] || 0; });
    return e;
  }, [goals.monthly, getDailyLog]);

  const initNotes = useCallback((date) => {
    const log = getDailyLog(date);
    const draft = loadDraft(date);
    const source = log?.closed ? log : draft || log;
    return source?.notes || '';
  }, [getDailyLog]);

  const [entries, setEntries] = useState(() => initEntries(today()));
  const [weeklyEntries, setWeeklyEntries] = useState(() => initWeeklyEntries(today()));
  const [monthlyEntries, setMonthlyEntries] = useState(() => initMonthlyEntries(today()));
  const [notes, setNotes] = useState(() => initNotes(today()));

  // Auto-save draft when values change (only if day is not closed)
  useEffect(() => {
    if (existingLog?.closed) return;
    saveDraft(selectedDate, { entries, weeklyEntries, monthlyEntries, notes });
  }, [entries, weeklyEntries, monthlyEntries, notes, selectedDate, existingLog?.closed]);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState(null);

  // Weekly/Monthly accumulated progress
  const weekRange = getWeekRange(selectedDate);
  const weekDays = getDaysInRange(weekRange.start, weekRange.end).map(d => toDateKey(d));
  const weeklyProgress = useMemo(() =>
    calculateWeeklyGoalsProgress(dailyLogs, weekDays, goals.weekly),
    [dailyLogs, weekDays, goals.weekly]
  );

  const monthRange = getMonthRange(selectedDate);
  const monthDays = getDaysInRange(monthRange.start, monthRange.end).map(d => toDateKey(d));
  const monthlyProgress = useMemo(() =>
    calculateMonthlyGoalsProgress(dailyLogs, monthDays, goals.monthly),
    [dailyLogs, monthDays, goals.monthly]
  );

  const handleDateChange = (newDate) => {
    setSelectedDate(newDate);
    setEntries(initEntries(newDate));
    setWeeklyEntries(initWeeklyEntries(newDate));
    setMonthlyEntries(initMonthlyEntries(newDate));
    setNotes(initNotes(newDate));
  };

  const handleCloseDay = () => {
    const score = calculateDailyScore(entries, goals.daily);
    const logData = {
      date: selectedDate,
      closed: true,
      closedAt: new Date().toISOString(),
      entries,
      weeklyEntries,
      monthlyEntries,
      score,
      notes,
    };
    saveDailyLog(selectedDate, logData);
    clearDraft(selectedDate);
    setResult(score);
    setShowResult(true);
    addToast(`Dia fechado! Score: ${score.percentage}%`);
  };

  const isClosed = existingLog?.closed;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-text-primary">📝 Produção do Dia</h1>
        <input
          type="date"
          value={selectedDate}
          onChange={e => handleDateChange(e.target.value)}
          className="bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm"
        />
      </div>

      {isClosed && (
        <div className="mb-6 p-4 bg-accent-green/10 border border-accent-green/30 rounded-xl flex items-center gap-3">
          <span className="text-2xl">✅</span>
          <div>
            <p className="text-sm font-medium text-accent-green">Dia já fechado</p>
            <p className="text-xs text-text-secondary">Score: {existingLog.score?.percentage}% - {existingLog.score?.rating?.label}</p>
          </div>
          <ScoreBadge percentage={existingLog.score?.percentage || 0} />
        </div>
      )}

      {/* Daily Goals */}
      <div className="bg-bg-secondary rounded-xl border border-border p-5 mb-4">
        <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">📅 Metas Diárias</h2>
        <div className="space-y-4">
          {goals.daily.filter(g => g.active).map(goal => (
            <div key={goal.id} className="flex items-center gap-4">
              <span className="text-xl w-8 text-center">{goal.emoji}</span>
              <div className="flex-1">
                <label className="text-sm text-text-primary">{goal.label}</label>
                <div className="text-xs text-text-secondary">Meta: {goal.target} | Peso: {goal.weight}</div>
              </div>
              <input
                type="number"
                value={entries[goal.id] || 0}
                onChange={e => setEntries({ ...entries, [goal.id]: Number(e.target.value) })}
                min="0"
                disabled={isClosed}
                className="w-24 bg-bg-input border border-border rounded-lg px-3 py-2 text-center text-text-primary text-lg font-bold disabled:opacity-50"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Weekly Goals */}
      {goals.weekly.filter(g => g.active).length > 0 && (
        <div className="bg-bg-secondary rounded-xl border border-border p-5 mb-4">
          <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">📆 Metas Semanais</h2>
          <div className="space-y-4">
            {goals.weekly.filter(g => g.active).map(goal => {
              const progress = weeklyProgress.find(p => p.id === goal.id);
              return (
                <div key={goal.id} className="flex items-center gap-4">
                  <span className="text-xl w-8 text-center">{goal.emoji}</span>
                  <div className="flex-1">
                    <label className="text-sm text-text-primary">{goal.label}</label>
                    <div className="text-xs text-text-secondary">
                      Semana: {(progress?.achieved || 0)}/{goal.target} | Peso: {goal.weight}
                    </div>
                  </div>
                  <input
                    type="number"
                    value={weeklyEntries[goal.id] || 0}
                    onChange={e => setWeeklyEntries({ ...weeklyEntries, [goal.id]: Number(e.target.value) })}
                    min="0"
                    disabled={isClosed}
                    className="w-24 bg-bg-input border border-border rounded-lg px-3 py-2 text-center text-text-primary text-lg font-bold disabled:opacity-50"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Monthly Goals */}
      {goals.monthly.filter(g => g.active).length > 0 && (
        <div className="bg-bg-secondary rounded-xl border border-border p-5 mb-4">
          <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">📈 Metas Mensais</h2>
          <div className="space-y-4">
            {goals.monthly.filter(g => g.active).map(goal => {
              const progress = monthlyProgress.find(p => p.id === goal.id);
              return (
                <div key={goal.id} className="flex items-center gap-4">
                  <span className="text-xl w-8 text-center">{goal.emoji}</span>
                  <div className="flex-1">
                    <label className="text-sm text-text-primary">{goal.label}</label>
                    <div className="text-xs text-text-secondary">
                      Mês: {(progress?.achieved || 0)}/{goal.target} | Peso: {goal.weight}
                    </div>
                  </div>
                  <input
                    type="number"
                    value={monthlyEntries[goal.id] || 0}
                    onChange={e => setMonthlyEntries({ ...monthlyEntries, [goal.id]: Number(e.target.value) })}
                    min="0"
                    disabled={isClosed}
                    className="w-24 bg-bg-input border border-border rounded-lg px-3 py-2 text-center text-text-primary text-lg font-bold disabled:opacity-50"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Notes */}
      <div className="bg-bg-secondary rounded-xl border border-border p-5 mb-6">
        <label className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-2 block">📝 Observações</label>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Como foi o dia? Alguma observação?"
          disabled={isClosed}
          rows={3}
          className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm resize-none disabled:opacity-50"
        />
      </div>

      {/* Close Day Button */}
      {!isClosed && (
        <button
          onClick={handleCloseDay}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-gradient-start to-gradient-end text-white text-lg font-bold hover:opacity-90 transition-opacity shadow-lg"
        >
          ✅ FECHAR O DIA
        </button>
      )}

      {/* Result Modal */}
      <Modal isOpen={showResult} onClose={() => setShowResult(false)} title="📊 Resultado do Dia" size="md">
        {result && (
          <div className="space-y-6">
            <div className="text-center">
              <span className="text-5xl">{result.rating.emoji}</span>
              <h2 className="text-2xl font-bold text-text-primary mt-2">{result.rating.label}!</h2>
              <ScoreBadge percentage={result.percentage} size="lg" />
            </div>

            <div className="space-y-3">
              {result.breakdown.map(item => (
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

            <div className="text-center p-4 bg-bg-tertiary rounded-lg">
              <span className="text-sm text-text-secondary">Total: </span>
              <span className="text-lg font-bold text-text-primary">
                {result.totalPoints.toFixed(1)} / {result.maxPoints.toFixed(1)} pts
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
