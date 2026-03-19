import { createContext, useContext, useEffect, useState } from 'react';
import { collection, doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';

const ClientsContext = createContext();

export function ClientsProvider({ children }) {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'clients'), (snap) => {
      const list = snap.docs.map(d => d.data());
      setClients(list);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const addClient = async (client) => {
    const newClient = {
      ...client,
      id: `cli_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'clients', newClient.id), newClient);
    return newClient;
  };

  const updateClient = async (id, updates) => {
    const client = clients.find(c => c.id === id);
    if (!client) return;
    const updated = { ...client, ...updates, updatedAt: new Date().toISOString() };
    await setDoc(doc(db, 'clients', id), updated);
  };

  const removeClient = async (id) => {
    await deleteDoc(doc(db, 'clients', id));
  };

  return (
    <ClientsContext.Provider value={{ clients, addClient, updateClient, removeClient, loading }}>
      {children}
    </ClientsContext.Provider>
  );
}

export function useClients() {
  const ctx = useContext(ClientsContext);
  if (!ctx) throw new Error('useClients must be used within ClientsProvider');
  return ctx;
}
