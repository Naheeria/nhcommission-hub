import { useState, useEffect } from 'react';
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

export function useCollection(name) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, name), orderBy('order', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setItems(docs);
      setLoading(false);
    }, () => {
      setLoading(false);
    });
    return unsub;
  }, [name]);

  const add = async (data) => {
    await addDoc(collection(db, name), {
      ...data,
      order: Date.now(),
      updatedAt: serverTimestamp(),
    });
  };

  const update = async (id, data) => {
    await updateDoc(doc(db, name, id), {
      ...data,
      updatedAt: serverTimestamp(),
    });
  };

  const remove = async (id) => {
    await deleteDoc(doc(db, name, id));
  };

  const move = async (id, dir) => {
    const idx = items.findIndex((i) => i.id === id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= items.length) return;
    const a = items[idx];
    const b = items[swapIdx];
    await Promise.all([
      updateDoc(doc(db, name, a.id), { order: b.order }),
      updateDoc(doc(db, name, b.id), { order: a.order }),
    ]);
  };

  return { items, add, update, remove, move, loading };
}
