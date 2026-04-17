import { useState } from 'react';
import { useCollection } from '../hooks/useCollection';
import { useAuthContext } from '../context/AuthContext';
import { escapeHtml, renderBody } from '../utils/markdown';
import SampleEditor from './SampleEditor';

export default function SamplesView({ currentSampleId, onNavigate }) {
  const { items, add, update, remove, move, loading } = useCollection('samples');
  const { isAdmin } = useAuthContext();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [unlockedIds, setUnlockedIds] = useState(new Set());
  const [pwInput, setPwInput] = useState('');
  const [pwError, setPwError] = useState(false);

  const detailItem = currentSampleId ? items.find((x) => x.id === currentSampleId) : null;

  const handleAdd = () => {
    setEditItem(null);
    setEditorOpen(true);
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setEditorOpen(true);
  };

  const handleSave = async (data) => {
    if (editItem) {
      await update(editItem.id, data);
    } else {
      await add(data);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('이 샘플을 삭제하시겠어요?')) {
      await remove(id);
      onNavigate(null);
    }
  };

  if (detailItem) {
    const isLocked = detailItem.password && !isAdmin && !unlockedIds.has(detailItem.id);

    const handleUnlock = () => {
      if (pwInput === detailItem.password) {
        setUnlockedIds((prev) => new Set(prev).add(detailItem.id));
        setPwInput('');
        setPwError(false);
      } else {
        setPwError(true);
      }
    };

    const rendered = !isLocked ? renderBody(detailItem.body) : null;
    return (
      <div className="view active" id="view-samples">
        <div id="samples-detail-view">
          <div className="card content-card">
            <button className="back-btn" onClick={() => { onNavigate(null); setPwInput(''); setPwError(false); }}>
              ← 목록으로
            </button>
            <div>
              {detailItem.tag && <span className="label">{escapeHtml(detailItem.tag)}</span>}
              <h1 className="sample-detail-title">{escapeHtml(detailItem.title)}</h1>
              <div className="sample-detail-meta">
                {detailItem.meta && <span>{escapeHtml(detailItem.meta)}</span>}
              </div>
            </div>
            {isLocked ? (
              <div className="sample-locked">
                <div className="sample-locked-icon">🔒</div>
                <p>이 글은 비밀번호로 보호되어 있습니다.</p>
                <div className="sample-locked-form">
                  <input
                    type="password"
                    placeholder="비밀번호 입력"
                    value={pwInput}
                    onChange={(e) => { setPwInput(e.target.value); setPwError(false); }}
                    onKeyDown={(e) => e.key === 'Enter' && handleUnlock()}
                  />
                  <button className="btn btn-primary" onClick={handleUnlock}>확인</button>
                </div>
                {pwError && <p className="sample-locked-error">비밀번호가 일치하지 않습니다.</p>}
              </div>
            ) : (
              <>
                {detailItem.thumb && (
                  <img src={detailItem.thumb} alt="" className="sample-detail-cover" />
                )}
                <div
                  className={`sample-detail-body ${rendered.className}`}
                  style={rendered.style ? { '--indent-size': rendered.style.match(/--indent-size:\s*([^;]+)/)?.[1] } : undefined}
                  dangerouslySetInnerHTML={{ __html: rendered.html }}
                />
              </>
            )}
            {isAdmin && (
              <div className="sample-detail-actions">
                <button className="btn btn-danger" onClick={() => handleDelete(detailItem.id)}>
                  삭제
                </button>
                <button className="btn btn-primary" onClick={() => handleEdit(detailItem)}>
                  편집
                </button>
              </div>
            )}
          </div>
        </div>
        <SampleEditor
          open={editorOpen}
          onClose={() => setEditorOpen(false)}
          onSave={handleSave}
          editItem={editItem}
        />
      </div>
    );
  }

  return (
    <div className="view active" id="view-samples">
      <div id="samples-list-view">
        <div className="card content-card">
          <span className="label">SAMPLE</span>
          <h1 className="page-title">샘플 글</h1>
          <p className="page-sub">카드를 클릭하면 전문을 읽을 수 있습니다.</p>
          <div className="section-header">
            <h2>Works</h2>
            {isAdmin && (
              <button className="btn btn-sm" onClick={handleAdd}>
                ＋ 샘플 추가
              </button>
            )}
          </div>
          <div className="sample-grid">
            {!loading && items.length === 0 && (
              <div className="empty" style={{ gridColumn: '1/-1' }}>
                아직 등록된 샘플이 없습니다.
              </div>
            )}
            {items.map((item, idx) => {
              const initial = (item.title || '?').trim().charAt(0);
              return (
                <div className="sample-card" key={item.id} onClick={() => onNavigate(item.id)}>
                  <div style={{ position: 'relative' }}>
                    {item.thumb ? (
                      <div
                        className="sample-thumb"
                        style={{ backgroundImage: `url('${escapeHtml(item.thumb)}')` }}
                      />
                    ) : (
                      <div className="sample-thumb placeholder">{escapeHtml(initial)}</div>
                    )}
                    {item.tag && <span className="sample-tag">{escapeHtml(item.tag)}</span>}
                    {item.password && <span className="sample-lock-badge">🔒</span>}
                  </div>
                  <div className="sample-info">
                    <div className="sample-title">{escapeHtml(item.title)}</div>
                    <div className="sample-meta">
                      {item.meta && <span>{escapeHtml(item.meta)}</span>}
                    </div>
                  </div>
                  {isAdmin && (
                    <div
                      className="contact-actions-row"
                      onClick={(e) => e.stopPropagation()}
                      style={{ padding: '6px 12px 10px' }}
                    >
                      <button
                        className="btn btn-sm btn-ghost"
                        onClick={() => move(item.id, 'up')}
                        disabled={idx === 0}
                        title="위로"
                      >↑</button>
                      <button
                        className="btn btn-sm btn-ghost"
                        onClick={() => move(item.id, 'down')}
                        disabled={idx === items.length - 1}
                        title="아래로"
                      >↓</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <SampleEditor
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
        editItem={editItem}
      />
    </div>
  );
}
