import { createContext, useContext, useEffect, useState } from 'react';
import { collection, doc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';

const ProductionContext = createContext();

export function ProductionProvider({ children }) {
  const [dailyLogs, setDailyLogs] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'logs'), (snap) => {
      const logs = {};
      snap.forEach(d => { logs[d.id] = d.data(); });
      setDailyLogs(logs);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const saveDailyLog = async (dateKey, logData) => {
    await setDoc(doc(db, 'logs', dateKey), { ...logData, date: dateKey });
  };

  const getDailyLog = (dateKey) => dailyLogs[dateKey] || null;

  const getLogsInRange = (startKey, endKey) => {
    return Object.entries(dailyLogs)
      .filter(([key]) => key >= startKey && key <= endKey)
      .reduce((acc, [key, val]) => ({ ...acc, [key]: val }), {});
  };

  return (
    <ProductionContext.Provider value={{ dailyLogs, saveDailyLog, getDailyLog, getLogsInRange, loading }}>
      {children}
    </ProductionContext.Provider>
  );
}

export function useProduction() {
  const ctx = useContext(ProductionContext);
  if (!ctx) throw new Error('useProduction must be used within ProductionProvider');
  return ctx;
}
