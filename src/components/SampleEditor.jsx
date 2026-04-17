import { useState, useEffect } from 'react';
import ImageUpload from './ImageUpload';

export default function SampleEditor({ open, onClose, onSave, editItem }) {
  const isEdit = !!editItem;
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('');
  const [meta, setMeta] = useState('');
  const [thumb, setThumb] = useState('');
  const [body, setBody] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (open) {
      setTitle(editItem?.title || '');
      setTag(editItem?.tag || '');
      setMeta(editItem?.meta || '');
      setThumb(editItem?.thumb || '');
      setBody(editItem?.body || '');
      setPassword(editItem?.password || '');
    }
  }, [open, editItem]);

  const handleSave = () => {
    if (!title.trim()) {
      alert('제목을 입력해 주세요.');
      return;
    }
    onSave({
      title: title.trim(),
      tag: tag.trim(),
      meta: meta.trim(),
      thumb: thumb.trim(),
      body,
      password: password.trim(),
    });
    handleClose();
  };

  const handleClose = () => {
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
          <h2>{isEdit ? '샘플 편집' : '새 샘플 추가'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={handleClose} aria-label="닫기">
            ✕
          </button>
        </div>
        <div className="modal-body">
          <div className="field">
            <label>제목</label>
            <input
              type="text"
              placeholder="예: 겨울의 편지"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="field-row">
            <div className="field" style={{ marginBottom: 0 }}>
              <label>장르 태그</label>
              <input
                type="text"
                placeholder="예: SHORT"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
              />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>분량 · 메타</label>
              <input
                type="text"
                placeholder="예: 2,400자 · 단편"
                value={meta}
                onChange={(e) => setMeta(e.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label>썸네일 이미지 (선택)</label>
            <ImageUpload
              value={thumb}
              onChange={setThumb}
              aspectRatio={16 / 9}
              hint="파일 선택 후 16:9 비율로 잘라낼 수 있습니다. (최대 10MB)"
            />
          </div>
          <div className="field">
            <label>본문 (마크다운)</label>
            <textarea
              placeholder="맨 첫 줄에 :indent 를 쓰면 소설처럼 문단 첫 줄 들여쓰기가 적용됩니다."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
            <div className="field-hint">
              <strong>소설식 첫 줄 들여쓰기</strong>: 본문 맨 위에 <code>:indent</code> 한 줄을
              쓰면 모든 문단의 첫 줄이 들여쓰기됩니다. 간격 지정은{' '}
              <code>:indent 1.5em</code>
              <br />
              그 외: <code>**굵게**</code>
              <code>*기울임*</code>
              <code>&gt; 인용</code>
              <code>- 목록</code>
              <code>---</code>
              <code>![alt](URL)</code>
            </div>
          </div>
          <div className="field">
            <label>비밀번호 잠금 (선택)</label>
            <input
              type="text"
              placeholder="비워두면 누구나 열람 가능"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="field-hint">설정하면 독자가 비밀번호를 입력해야 본문을 볼 수 있습니다.</div>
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
