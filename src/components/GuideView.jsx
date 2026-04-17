import { useState } from 'react';
import { useCollection } from '../hooks/useCollection';
import { useAuthContext } from '../context/AuthContext';
import { escapeHtml, renderBody } from '../utils/markdown';
import Editor from './Editor';

export default function GuideView() {
  const { items, add, update, remove, move, loading } = useCollection('guide');
  const { isAdmin } = useAuthContext();
  const [openIds, setOpenIds] = useState(new Set());
  const [editorOpen, setEditorOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const toggle = (id) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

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
    if (confirm('이 항목을 삭제하시겠어요?')) {
      await remove(id);
    }
  };

  return (
    <div className="view active" id="view-guide">
      <div className="card content-card">
        <span className="label">COMMISSION</span>
        <h1 className="page-title">커미션 안내</h1>
        <p className="page-sub">각 항목을 클릭하면 세부 내용이 펼쳐집니다.</p>
        <div className="section-header">
          <h2>Overview</h2>
          {isAdmin && (
            <button className="btn btn-sm" onClick={handleAdd}>
              ＋ 항목 추가
            </button>
          )}
        </div>
        <div className="guide-list">
          {!loading && items.length === 0 && (
            <div className="empty">아직 등록된 항목이 없습니다.</div>
          )}
          {items.map((item, idx) => {
            const num = String(idx + 1).padStart(3, '0');
            const isOpen = openIds.has(item.id);
            const rendered = renderBody(item.body);
            return (
              <div className={`guide-item${isOpen ? ' open' : ''}`} key={item.id}>
                <div className="guide-head" onClick={() => toggle(item.id)}>
                  <span className="guide-num">{num}</span>
                  <span className="guide-title">{escapeHtml(item.title)}</span>
                  {item.meta && <span className="guide-meta">{escapeHtml(item.meta)}</span>}
                  <span className="guide-chev">›</span>
                </div>
                <div className="guide-body">
                  <div
                    className={rendered.className}
                    style={rendered.style ? { '--indent-size': rendered.style.match(/--indent-size:\s*([^;]+)/)?.[1] } : undefined}
                    dangerouslySetInnerHTML={{ __html: rendered.html }}
                  />
                  {isAdmin && (
                    <div className="guide-actions">
                      <button
                        className="btn btn-sm btn-ghost"
                        onClick={(e) => { e.stopPropagation(); move(item.id, 'up'); }}
                        disabled={idx === 0}
                        title="위로"
                      >↑</button>
                      <button
                        className="btn btn-sm btn-ghost"
                        onClick={(e) => { e.stopPropagation(); move(item.id, 'down'); }}
                        disabled={idx === items.length - 1}
                        title="아래로"
                      >↓</button>
                      <button
                        className="btn btn-sm btn-ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(item);
                        }}
                      >
                        편집
                      </button>
                      <button
                        className="btn btn-sm btn-ghost btn-danger"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(item.id);
                        }}
                      >
                        삭제
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <Editor
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
        editItem={editItem}
      />
    </div>
  );
}
