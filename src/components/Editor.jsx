import { useState, useEffect } from 'react';

export default function Editor({ open, onClose, onSave, editItem }) {
  const isEdit = !!editItem;
  const [title, setTitle] = useState('');
  const [meta, setMeta] = useState('');
  const [body, setBody] = useState('');

  useEffect(() => {
    if (open) {
      setTitle(editItem?.title || '');
      setMeta(editItem?.meta || '');
      setBody(editItem?.body || '');
    }
  }, [open, editItem]);

  const handleSave = () => {
    if (!title.trim()) {
      alert('제목을 입력해 주세요.');
      return;
    }
    onSave({ title: title.trim(), meta: meta.trim(), body });
    handleClose();
  };

  const handleClose = () => {
    setTitle('');
    setMeta('');
    setBody('');
    onClose();
  };

  return (
    <div
      className={`modal-backdrop${open ? ' open' : ''}`}
      onClick={(e) => e.target === e.currentTarget && handleClose()}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal">
        <div className="modal-head">
          <h2>{isEdit ? '항목 편집' : '새 항목 추가'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={handleClose} aria-label="닫기">
            ✕
          </button>
        </div>
        <div className="modal-body">
          <div className="field">
            <label>제목</label>
            <input
              type="text"
              placeholder="예: 분량과 가격"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="field">
            <label>부제 / 메타 (선택)</label>
            <input
              type="text"
              placeholder="예: 기본 단가"
              value={meta}
              onChange={(e) => setMeta(e.target.value)}
            />
          </div>
          <div className="field">
            <label>본문 (마크다운)</label>
            <textarea
              placeholder={'**굵게** *기울임* > 인용 - 목록 --- 구분선'}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
            <div className="field-hint">
              <code>**굵게**</code>
              <code>*기울임*</code>
              <code>&gt; 인용</code>
              <code>&gt;&gt; 중첩</code>
              <code>- 목록</code>
              <code>---</code>
              <code>![alt](URL)</code>
              <code>[링크](URL)</code>
            </div>
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn" onClick={handleClose}>
            취소
          </button>
          <button className="btn btn-primary" onClick={handleSave}>
            저장
          </button>
        </div>
      </div>
    </div>
  );
}
