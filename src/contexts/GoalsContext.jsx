import { createContext, useContext, useEffect, useState } from 'react';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { DEFAULT_GOALS } from '../data/defaults';

const GoalsContext = createContext();

export function GoalsProvider({ children }) {
  const [goals, setGoalsState] = useState(DEFAULT_GOALS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ref = doc(db, 'goals', 'config');
    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        setGoalsState(snap.data());
      } else {
        setDoc(ref, DEFAULT_GOALS);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const setGoals = async (updater) => {
    const newGoals = typeof updater === 'function' ? updater(goals) : updater;
    await setDoc(doc(db, 'goals', 'config'), newGoals);
  };

  const updateGoals = (period, newGoals) => setGoals(prev => ({ ...prev, [period]: newGoals }));
  const addGoal = (period, goal) => setGoals(prev => ({
    ...prev,
    [period]: [...prev[period], { ...goal, id: `goal_${Date.now()}`, active: true }],
  }));
  const removeGoal = (period, goalId) => setGoals(prev => ({
    ...prev,
    [period]: prev[period].filter(g => g.id !== goalId),
  }));
  const updateGoal = (period, goalId, updates) => setGoals(prev => ({
    ...prev,
    [period]: prev[period].map(g => g.id === goalId ? { ...g, ...updates } : g),
  }));

  return (
    <GoalsContext.Provider value={{ goals, setGoals, updateGoals, addGoal, removeGoal, updateGoal, loading }}>
      {children}
    </GoalsContext.Provider>
  );
}

export function useGoals() {
  const ctx = useContext(GoalsContext);
  if (!ctx) throw new Error('useGoals must be used within GoalsProvider');
  return ctx;
}
