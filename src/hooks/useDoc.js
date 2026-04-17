import { useState, useEffect } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

export function useDoc(collectionName, docId) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, collectionName, docId), (snap) => {
      setData(snap.exists() ? snap.data() : null);
      setLoading(false);
    }, () => {
      setLoading(false);
    });
    return unsub;
  }, [collectionName, docId]);

  const save = async (newData) => {
    await setDoc(doc(db, collectionName, docId), newData);
  };

  return { data, save, loading };
}
