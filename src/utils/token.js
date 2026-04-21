import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

export function generateTokenCode() {
  const chars = '0123456789abcdefghijklmnopqrstuvwxyz';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return 'RVW-' + code;
}

export async function createToken(note = '') {
  let code;
  let tries = 0;
  while (tries < 10) {
    code = generateTokenCode();
    const snap = await getDoc(doc(db, 'reviewTokens', code));
    if (!snap.exists()) break;
    tries++;
  }
  await setDoc(doc(db, 'reviewTokens', code), {
    code,
    createdAt: serverTimestamp(),
    used: false,
    usedAt: null,
    reviewId: null,
    note: note.trim(),
  });
  return code;
}
