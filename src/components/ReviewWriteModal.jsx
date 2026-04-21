import { useState } from 'react';
import StarRating from './StarRating';
import ImageUpload from './ImageUpload';
import { validateToken, submitReview } from '../hooks/useReviews';

const INITIAL = {
  rating: 0,
  nickname: '',
  twitter: '',
  genre: '',
  wordCount: '',
  publicBody: '',
  privateFeedback: '',
  image: '',
};

export default function ReviewWriteModal({ open, onClose }) {
  const [step, setStep] = useState(1);
  const [tokenInput, setTokenInput] = useState('');
  const [tokenCode, setTokenCode] = useState('');
  const [tokenError, setTokenError] = useState('');
  const [tokenLoading, setTokenLoading] = useState(false);

  const [form, setForm] = useState(INITIAL);
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const reset = () => {
    setStep(1);
    setTokenInput('');
    setTokenCode('');
    setTokenError('');
    setForm(INITIAL);
    setSubmitError('');
    setDone(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleTokenChange = (val) => {
    let v = val.replace(/[^A-Za-z0-9-]/g, '');
    // 앞에 RVW- 프리픽스 자동 처리
    const upper = v.toUpperCase();
    if (upper.startsWith('RVW-')) {
      v = 'RVW-' + v.slice(4).toLowerCase();
    } else if (v.length > 0) {
      v = v.toLowerCase();
    }
    if (v.length > 10) v = v.slice(0, 10);
    setTokenInput(v);
    setTokenError('');
  };

  const handleTokenNext = async () => {
    // 소문자로 정규화 (토큰은 소문자로 저장됨)
    const code = 'RVW-' + tokenInput.replace(/^RVW-/i, '').toLowerCase();
    if (!code.match(/^RVW-[a-z0-9]{6}$/)) {
      setTokenError('코드 형식이 올바르지 않습니다. (예: RVW-a7kx9m)');
      return;
    }
    setTokenLoading(true);
    const result = await validateToken(code);
    setTokenLoading(false);
    if (!result.valid) {
      setTokenError(result.reason);
      return;
    }
    setTokenCode(code);
    setStep(2);
  };

  const setField = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async () => {
    if (!form.nickname.trim()) {
      setSubmitError('닉네임을 입력해 주세요.');
      return;
    }
    setSubmitting(true);
    setSubmitError('');
    try {
      await submitReview(tokenCode, {
        ...form,
        nickname: form.nickname.trim(),
        twitter: form.twitter.trim().replace(/^@/, ''),
        rating: form.rating || null,
      });
      setDone(true);
    } catch (e) {
      setSubmitError(e.message || '제출 중 오류가 발생했습니다. 다시 시도하거나 DM으로 문의해 주세요.');
    }
    setSubmitting(false);
  };

  if (!open) return null;

  return (
    <div
      className="modal-backdrop open"
      onClick={(e) => e.target === e.currentTarget && handleClose()}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal">
        <div className="modal-head">
          <h2>{step === 1 ? '토큰 확인' : '리뷰 작성'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={handleClose} aria-label="닫기">✕</button>
        </div>

        {done ? (
          <div className="modal-body" style={{ textAlign: 'center', padding: '40px 24px' }}>
            <div style={{ fontSize: 36, marginBottom: 16 }}>✉️</div>
            <p style={{ fontWeight: 600, marginBottom: 8 }}>리뷰가 제출되었습니다.</p>
            <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.7 }}>
              검토 후 공개될 예정입니다. 감사합니다!
            </p>
            <button className="btn btn-primary" style={{ marginTop: 24 }} onClick={handleClose}>닫기</button>
          </div>
        ) : step === 1 ? (
          <>
            <div className="modal-body">
              <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 20, lineHeight: 1.7 }}>
                커미션 완료 후 전달받으신 코드를 입력해 주세요.
              </p>
              <div className="field">
                <label>리뷰 코드</label>
                <input
                  type="text"
                  placeholder="RVW-XXXXXX"
                  value={tokenInput}
                  onChange={(e) => handleTokenChange(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleTokenNext()}
                  autoComplete="off"
                />
                {tokenError && (
                  <div style={{ fontSize: 12, color: 'var(--danger)', marginTop: 6 }}>{tokenError}</div>
                )}
                <div className="field-hint">* 코드를 잃어버리셨다면 DM 주세요.</div>
              </div>
            </div>
            <div className="modal-foot">
              <button className="btn" onClick={handleClose}>취소</button>
              <button className="btn btn-primary" onClick={handleTokenNext} disabled={tokenLoading}>
                {tokenLoading ? '확인 중…' : '다음'}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="modal-body">
              <div className="field">
                <label>별점 <span style={{ fontWeight: 400, color: 'var(--text-3)', fontSize: 11 }}>(선택)</span></label>
                <StarRating value={form.rating} onChange={(v) => setField('rating', v)} size={28} />
              </div>
              <div className="field-row">
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>닉네임 <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <input
                    type="text"
                    placeholder="공개될 이름"
                    maxLength={30}
                    value={form.nickname}
                    onChange={(e) => setField('nickname', e.target.value)}
                  />
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>트위터 <span style={{ fontWeight: 400, color: 'var(--text-3)', fontSize: 11 }}>(선택)</span></label>
                  <input
                    type="text"
                    placeholder="@handle"
                    maxLength={30}
                    value={form.twitter}
                    onChange={(e) => setField('twitter', e.target.value)}
                  />
                </div>
              </div>
              <div className="field-row">
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>장르/CP <span style={{ fontWeight: 400, color: 'var(--text-3)', fontSize: 11 }}>(선택)</span></label>
                  <input
                    type="text"
                    maxLength={50}
                    value={form.genre}
                    onChange={(e) => setField('genre', e.target.value)}
                  />
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>분량 <span style={{ fontWeight: 400, color: 'var(--text-3)', fontSize: 11 }}>(선택)</span></label>
                  <input
                    type="text"
                    maxLength={30}
                    value={form.wordCount}
                    onChange={(e) => setField('wordCount', e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label>공개 리뷰 <span style={{ fontWeight: 400, color: 'var(--text-3)', fontSize: 11 }}>(선택 · 마크다운 사용 가능)</span></label>
                <textarea
                  rows={5}
                  maxLength={2000}
                  placeholder="사이트에 공개될 리뷰를 남겨주세요."
                  value={form.publicBody}
                  onChange={(e) => setField('publicBody', e.target.value)}
                />
                <div className="field-hint" style={{ textAlign: 'right' }}>{form.publicBody.length} / 2000</div>
              </div>
              <div className="field">
                <label>이미지 <span style={{ fontWeight: 400, color: 'var(--text-3)', fontSize: 11 }}>(선택 · 1장)</span></label>
                <ImageUpload
                  value={form.image}
                  onChange={(v) => setField('image', v)}
                  hint="JPG/PNG/WEBP · 5MB 이하 권장"
                />
              </div>
              <div className="field">
                <label>비공개 피드백 <span style={{ fontWeight: 400, color: 'var(--text-3)', fontSize: 11 }}>(선택 · 작가에게만 전달됩니다)</span></label>
                <textarea
                  rows={3}
                  maxLength={2000}
                  placeholder="작가에게 직접 전달할 피드백을 적어주세요."
                  value={form.privateFeedback}
                  onChange={(e) => setField('privateFeedback', e.target.value)}
                />
              </div>
              {submitError && (
                <div style={{ fontSize: 12, color: 'var(--danger)', marginTop: 4 }}>{submitError}</div>
              )}
              <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 8 }}>
                ※ 리뷰는 검토 후 공개됩니다.
              </div>
            </div>
            <div className="modal-foot">
              <button className="btn" onClick={() => setStep(1)} disabled={submitting}>이전</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
                {submitting ? '제출 중…' : '제출'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
