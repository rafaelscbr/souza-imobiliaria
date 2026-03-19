import { createContext, useContext, useEffect, useState } from 'react';
import { collection, doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';

const PropertiesContext = createContext();

export function PropertiesProvider({ children }) {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'properties'), (snap) => {
      const list = snap.docs.map(d => d.data());
      setProperties(list);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const addProperty = async (property) => {
    const pricePerM2 = property.areaM2 > 0 ? Math.round(property.price / property.areaM2) : 0;
    const newProperty = {
      ...property,
      pricePerM2,
      id: `prop_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'properties', newProperty.id), newProperty);
    return newProperty;
  };

  const updateProperty = async (id, updates) => {
    const property = properties.find(p => p.id === id);
    if (!property) return;
    const updated = { ...property, ...updates, updatedAt: new Date().toISOString() };
    if (updated.areaM2 > 0 && updated.price > 0) {
      updated.pricePerM2 = Math.round(updated.price / updated.areaM2);
    }
    await setDoc(doc(db, 'properties', id), updated);
  };

  const removeProperty = async (id) => {
    await deleteDoc(doc(db, 'properties', id));
  };

  return (
    <PropertiesContext.Provider value={{ properties, addProperty, updateProperty, removeProperty, loading }}>
      {children}
    </PropertiesContext.Provider>
  );
}

export function useProperties() {
  const ctx = useContext(PropertiesContext);
  if (!ctx) throw new Error('useProperties must be used within PropertiesProvider');
  return ctx;
}
