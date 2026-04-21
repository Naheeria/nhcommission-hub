import { useState } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { useReviews, useAdminReviews, useRecentTokens, approveReview, hideReview, deleteReview, updateReview } from '../hooks/useReviews';
import { createToken } from '../utils/token';
import StarRating from './StarRating';
import ImageUpload from './ImageUpload';
import ReviewWriteModal from './ReviewWriteModal';
import { renderMarkdown } from '../utils/markdown';

function formatDate(ts) {
  if (!ts) return '';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

function ImageLightbox({ src, onClose }) {
  if (!src) return null;
  return (
    <div
      className="lightbox-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <img src={src} alt="" className="lightbox-img" onClick={(e) => e.stopPropagation()} />
      <button className="lightbox-close" onClick={onClose} aria-label="닫기">✕</button>
    </div>
  );
}

function ReviewCard({ review, isAdmin }) {
  // IMPORTANT: privateFeedback is NEVER rendered in the public card — admin panel only
  const meta = [review.nickname, review.genre, review.wordCount].filter(Boolean).join(' · ');
  const rendered = review.publicBody ? renderMarkdown(review.publicBody) : '';
  const [lightbox, setLightbox] = useState(null);
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="review-card">
      <div className="review-card-head">
        {review.rating ? <StarRating value={review.rating} readonly size={14} /> : <span />}
        <span className="review-date">{formatDate(review.createdAt)}</span>
      </div>
      {review.image && (
        <>
          <img
            src={review.image}
            alt=""
            className="review-thumb"
            onClick={() => setLightbox(review.image)}
          />
          <ImageLightbox src={lightbox} onClose={() => setLightbox(null)} />
        </>
      )}
      {rendered && (
        <div className={`review-body-wrap${expanded ? ' expanded' : ''}`}>
          <div
            className="review-body prose"
            dangerouslySetInnerHTML={{ __html: rendered }}
          />
          {!expanded && <div className="review-fade" />}
        </div>
      )}
      {rendered && (
        <button
          className="review-expand-btn"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? '접기 ▲' : '더 보기 ▼'}
        </button>
      )}
      <div className="review-card-foot">
        <span className="review-meta">{meta}</span>
        {review.twitter && (
          <a
            href={`https://twitter.com/${review.twitter}`}
            target="_blank"
            rel="noopener noreferrer"
            className="review-twitter"
          >
            @{review.twitter}
          </a>
        )}
      </div>
    </div>
  );
}

// ─── Admin Console ────────────────────────────────────────────
function AdminReviewCard({ review, onApprove, onHide, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const startEdit = () => {
    setEditForm({
      rating: review.rating ?? 0,
      nickname: review.nickname || '',
      twitter: review.twitter || '',
      genre: review.genre || '',
      wordCount: review.wordCount || '',
      publicBody: review.publicBody || '',
      privateFeedback: review.privateFeedback || '',
      image: review.image || '',
    });
    setEditing(true);
  };

  const setEF = (key, val) => setEditForm((f) => ({ ...f, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateReview(review.id, {
        rating: editForm.rating || null,
        nickname: editForm.nickname.trim(),
        twitter: editForm.twitter.trim().replace(/^@/, ''),
        genre: editForm.genre.trim(),
        wordCount: editForm.wordCount.trim(),
        publicBody: editForm.publicBody,
        privateFeedback: editForm.privateFeedback,
        image: editForm.image || '',
      });
      setEditing(false);
    } catch (e) {
      alert('저장 실패: ' + e.message);
    }
    setSaving(false);
  };  const meta = [review.nickname, review.genre, review.wordCount].filter(Boolean).join(' · ');
  const publicRendered = review.publicBody ? renderMarkdown(review.publicBody) : '';

  return (
    <div className="review-card review-card-admin">
      <div className="review-card-head">
        {review.rating ? <StarRating value={review.rating} readonly size={13} /> : <span />}
        <span style={{ fontSize: 11, color: 'var(--text-3)' }}>{formatDate(review.createdAt)}</span>
        <span style={{ fontSize: 10, color: 'var(--text-4)', marginLeft: 'auto' }}>
          {review.tokenCode}
        </span>
      </div>

      {editing ? (
        /* ── 인라인 수정 폼 ── */
        <div className="review-edit-form">
          <div className="review-edit-section">
            <span className="review-edit-label">별점</span>
            <StarRating value={editForm.rating} onChange={(v) => setEF('rating', v)} size={22} />
          </div>
          <div className="review-edit-row">
            <div className="review-edit-field">
              <label className="review-edit-label">닉네임</label>
              <input value={editForm.nickname} maxLength={30} onChange={(e) => setEF('nickname', e.target.value)} />
            </div>
            <div className="review-edit-field">
              <label className="review-edit-label">트위터</label>
              <input value={editForm.twitter} maxLength={30} placeholder="@handle" onChange={(e) => setEF('twitter', e.target.value)} />
            </div>
          </div>
          <div className="review-edit-row">
            <div className="review-edit-field">
              <label className="review-edit-label">장르/CP</label>
              <input value={editForm.genre} maxLength={50} onChange={(e) => setEF('genre', e.target.value)} />
            </div>
            <div className="review-edit-field">
              <label className="review-edit-label">분량</label>
              <input value={editForm.wordCount} maxLength={30} onChange={(e) => setEF('wordCount', e.target.value)} />
            </div>
          </div>
          <div className="review-edit-section">
            <label className="review-edit-label">공개 리뷰</label>
            <textarea className="review-edit-textarea" rows={4} maxLength={2000} value={editForm.publicBody} onChange={(e) => setEF('publicBody', e.target.value)} />
          </div>
          <div className="review-edit-section">
            <label className="review-edit-label">비공개 피드백 <span style={{ fontWeight: 400, opacity: 0.6 }}>(관리자 전용)</span></label>
            <textarea className="review-edit-textarea" rows={3} maxLength={2000} value={editForm.privateFeedback} onChange={(e) => setEF('privateFeedback', e.target.value)} />
          </div>
          <div className="review-edit-section">
            <label className="review-edit-label">이미지</label>
            <ImageUpload value={editForm.image} onChange={(v) => setEF('image', v)} hint="JPG/PNG/WEBP" />
          </div>
          <div className="review-edit-actions">
            <button className="btn btn-sm btn-primary" onClick={handleSave} disabled={saving}>{saving ? '저장 중…' : '저장'}</button>
            <button className="btn btn-sm" onClick={() => setEditing(false)} disabled={saving}>취소</button>
          </div>
        </div>
      ) : (
        /* ── 읽기 뷰 ── */
        <>
          <div className="review-meta" style={{ marginBottom: 8 }}>{meta}</div>
          {review.twitter && (
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 8 }}>@{review.twitter}</div>
          )}
          {review.image && (
            <>
              <img
                src={review.image}
                alt=""
                className="review-thumb"
                onClick={() => setLightbox(review.image)}
              />
              <ImageLightbox src={lightbox} onClose={() => setLightbox(null)} />
            </>
          )}
          {publicRendered && (
            <div
              className="review-body prose"
              style={{ marginBottom: 10 }}
              dangerouslySetInnerHTML={{ __html: publicRendered }}
            />
          )}
          {/* privateFeedback — admin-only section, never in public view */}
          {review.privateFeedback && (
            <div className="review-private-feedback">
              <div className="review-private-label">비공개 피드백</div>
              <p style={{ fontSize: 13, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{review.privateFeedback}</p>
            </div>
          )}
        </>
      )}

      <div className="review-admin-actions">
        {!editing && (
          <button className="btn btn-sm" onClick={startEdit}>수정</button>
        )}
        {review.status === 'pending' && (
          <>
            <button className="btn btn-sm btn-primary" onClick={() => onApprove(review.id)}>승인</button>
            <button className="btn btn-sm" onClick={() => onHide(review.id)}>비공개</button>
          </>
        )}
        {review.status === 'approved' && (
          <button className="btn btn-sm" onClick={() => onHide(review.id)}>비공개로 전환</button>
        )}
        {review.status === 'hidden' && (
          <button className="btn btn-sm btn-primary" onClick={() => onApprove(review.id)}>공개로 전환</button>
        )}
        <button className="btn btn-sm btn-danger" onClick={() => onDelete(review.id)}>삭제</button>
      </div>
    </div>
  );
}

function AdminReviewPanel() {
  const [activeStatus, setActiveStatus] = useState('pending');
  const { reviews: pending } = useAdminReviews('pending');
  const { reviews: approved } = useAdminReviews('approved');
  const { reviews: hidden } = useAdminReviews('hidden');

  const counts = { pending: pending.length, approved: approved.length, hidden: hidden.length };
  const currentList = { pending, approved, hidden }[activeStatus] || [];
  const LABELS = { pending: '검토 대기', approved: '공개 중', hidden: '비공개' };

  const handleApprove = (id) => approveReview(id);
  const handleHide = (id) => hideReview(id);
  const handleDelete = async (id) => {
    if (confirm('이 리뷰를 삭제하시겠어요?')) await deleteReview(id);
  };

  return (
    <div>
      <div className="review-admin-tabs">
        {['pending', 'approved', 'hidden'].map((s) => (
          <button
            key={s}
            className={`review-admin-tab${activeStatus === s ? ' active' : ''}`}
            onClick={() => setActiveStatus(s)}
          >
            {LABELS[s]} ({counts[s]})
          </button>
        ))}
      </div>
      {currentList.length === 0 ? (
        <div className="empty" style={{ padding: '30px 0' }}>해당 상태의 리뷰가 없습니다.</div>
      ) : (
        currentList.map((r) => (
          <AdminReviewCard
            key={r.id}
            review={r}
            onApprove={handleApprove}
            onHide={handleHide}
            onDelete={handleDelete}
          />
        ))
      )}
    </div>
  );
}

function AdminTokenPanel() {
  const { tokens } = useRecentTokens();
  const [note, setNote] = useState('');
  const [creating, setCreating] = useState(false);
  const [lastCode, setLastCode] = useState('');

  const handleCreate = async () => {
    setCreating(true);
    try {
      const code = await createToken(note);
      setLastCode(code);
      await navigator.clipboard.writeText(code);
      alert(`토큰이 발급되었습니다: ${code}\n클립보드에 복사되었습니다.`);
      setNote('');
    } catch (e) {
      alert('토큰 발급 실패: ' + e.message);
    }
    setCreating(false);
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input
          style={{ flex: 1 }}
          placeholder="메모 (예: 창호기려 5000자 · @handle)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
        />
        <button className="btn btn-primary btn-sm" onClick={handleCreate} disabled={creating}>
          {creating ? '발급 중…' : '토큰 발급'}
        </button>
      </div>
      {lastCode && (
        <div style={{ fontSize: 12, color: 'var(--text-2)', marginBottom: 12 }}>
          발급됨: <code style={{ background: 'var(--card-2)', padding: '2px 6px', borderRadius: 4 }}>{lastCode}</code>
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {tokens.map((t) => (
          <div key={t.id} className="token-row">
            <code className="token-code">{t.code}</code>
            <span className="token-note">{t.note}</span>
            <span className={`token-badge${t.used ? ' used' : ' unused'}`}>
              {t.used ? '사용됨' : '미사용'}
            </span>
            <span style={{ fontSize: 11, color: 'var(--text-4)' }}>{formatDate(t.createdAt)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main ReviewsView ─────────────────────────────────────────
export default function ReviewsView() {
  const { isAdmin } = useAuthContext();
  const { reviews, loading } = useReviews();
  const [writeOpen, setWriteOpen] = useState(false);

  const avgRating = reviews.length >= 10
    ? (reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.filter((r) => r.rating).length)
    : null;

  return (
    <div className="view active" id="view-reviews">
      {/* ── Admin Console (조건부 렌더링, DOM에서 완전 제거) ── */}
      {isAdmin && (
        <div className="card content-card admin-console-card">
          <span className="label">ADMIN</span>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: '8px 0 20px' }}>관리자 콘솔</h2>

          <div className="section-header" style={{ marginBottom: 14 }}>
            <h2>토큰 발급</h2>
          </div>
          <AdminTokenPanel />

          <div className="section-header" style={{ marginTop: 28, marginBottom: 14 }}>
            <h2>리뷰 관리</h2>
          </div>
          <AdminReviewPanel />
        </div>
      )}

      {/* ── 공개 리뷰 영역 ── */}
      <div className="card content-card">
        <div className="section-header" style={{ marginBottom: 20 }}>
          <div>
            <span className="label">REVIEWS</span>
            <h1 className="page-title" style={{ marginTop: 6 }}>후기</h1>
            {avgRating && (
              <div style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 4 }}>
                <StarRating value={avgRating} readonly size={13} />
                {' '}
                <span style={{ fontWeight: 600 }}>{avgRating.toFixed(1)}</span>
                <span style={{ color: 'var(--text-3)' }}> · {reviews.filter((r) => r.rating).length}개</span>
              </div>
            )}
          </div>
          <button className="btn btn-sm" onClick={() => setWriteOpen(true)}>리뷰 쓰기</button>
        </div>

        {loading ? null : reviews.length === 0 ? (
          <div className="empty">아직 리뷰가 쌓이고 있어요.</div>
        ) : (
          <div className="review-list">
            {reviews.map((r) => (
              <ReviewCard key={r.id} review={r} isAdmin={isAdmin} />
            ))}
          </div>
        )}
      </div>

      <ReviewWriteModal open={writeOpen} onClose={() => setWriteOpen(false)} />
    </div>
  );
}
