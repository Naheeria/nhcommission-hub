import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

// Public hook: approved reviews only (realtime)
export function useReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const q = query(
      collection(db, 'reviews'),
      where('status', '==', 'approved'),
      orderBy('approvedAt', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      setReviews(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }, (e) => {
      setError(e);
      setLoading(false);
    });
    return unsub;
  }, []);

  return { reviews, loading, error };
}

// Admin hook: all reviews realtime by status
export function useAdminReviews(status) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'reviews'),
      where('status', '==', status),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      setReviews(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }, (e) => {
      console.error('[useAdminReviews] status=' + status, e);
      setLoading(false);
    });
    return unsub;
  }, [status]);

  return { reviews, loading };
}

// Admin hook: recent tokens
export function useRecentTokens() {
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'reviewTokens'),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      setTokens(snap.docs.map((d) => ({ id: d.id, ...d.data() })).slice(0, 10));
      setLoading(false);
    }, () => setLoading(false));
    return unsub;
  }, []);

  return { tokens, loading };
}

export async function approveReview(id) {
  await updateDoc(doc(db, 'reviews', id), {
    status: 'approved',
    approvedAt: serverTimestamp(),
  });
}

export async function hideReview(id) {
  await updateDoc(doc(db, 'reviews', id), {
    status: 'hidden',
    approvedAt: null,
  });
}

export async function deleteReview(id) {
  await deleteDoc(doc(db, 'reviews', id));
}

export async function updateReview(id, data) {
  await updateDoc(doc(db, 'reviews', id), data);
}

export async function submitReview(tokenCode, data) {
  const tokenRef = doc(db, 'reviewTokens', tokenCode);
  let newReviewId;
  await runTransaction(db, async (tx) => {
    const tokenSnap = await tx.get(tokenRef);
    if (!tokenSnap.exists()) throw new Error('유효하지 않은 코드입니다.');
    if (tokenSnap.data().used) throw new Error('이미 사용된 코드입니다.');

    const reviewRef = doc(collection(db, 'reviews'));
    newReviewId = reviewRef.id;

    tx.set(reviewRef, {
      tokenCode,
      rating: data.rating ?? null,
      nickname: data.nickname,
      twitter: data.twitter || '',
      genre: data.genre || '',
      wordCount: data.wordCount || '',
      publicBody: data.publicBody || '',
      // privateFeedback is admin-only — never rendered in public view
      privateFeedback: data.privateFeedback || '',
      image: data.image || '',
      status: 'pending',
      createdAt: serverTimestamp(),
      approvedAt: null,
    });
    tx.update(tokenRef, {
      used: true,
      usedAt: serverTimestamp(),
      reviewId: newReviewId,
    });
  });
  return newReviewId;
}

export async function validateToken(code) {
  const snap = await getDoc(doc(db, 'reviewTokens', code));
  if (!snap.exists()) return { valid: false, reason: '유효하지 않은 코드입니다.' };
  if (snap.data().used) return { valid: false, reason: '이미 사용된 코드입니다. 리뷰 수정이 필요하시면 DM 부탁드려요.' };
  return { valid: true };
}
