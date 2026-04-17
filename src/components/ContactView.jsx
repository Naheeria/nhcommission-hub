import { useState } from 'react';
import { useCollection } from '../hooks/useCollection';
import { useAuthContext } from '../context/AuthContext';
import { escapeHtml, renderBody } from '../utils/markdown';
import Editor from './Editor';

export default function ContactView() {
  const { items, add, update, remove, move, loading } = useCollection('contact');
  const { isAdmin } = useAuthContext();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);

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
    <div className="view active" id="view-contact">
      <div className="card content-card">
        <span className="label">CONTACT</span>
        <h1 className="page-title">문의</h1>
        <p className="page-sub">아래 경로 중 편하신 곳으로 연락 주세요.</p>
        <div className="section-header">
          <h2>Channels</h2>
          {isAdmin && (
            <button className="btn btn-sm" onClick={handleAdd}>
              ＋ 항목 추가
            </button>
          )}
        </div>
        <div className="contact-grid">
          {!loading && items.length === 0 && (
            <div className="empty">아직 등록된 항목이 없습니다.</div>
          )}
          {items.map((item, idx) => {
            const rendered = renderBody(item.body);
            return (
              <div className="contact-item" key={item.id}>
                <h3>
                  {escapeHtml(item.title)}
                  {item.meta && (
                    <span className="label label-muted" style={{ marginBottom: 0 }}>
                      {escapeHtml(item.meta)}
                    </span>
                  )}
                </h3>
                <div
                  className={`contact-item-body ${rendered.className}`}
                  style={rendered.style ? { '--indent-size': rendered.style.match(/--indent-size:\s*([^;]+)/)?.[1] } : undefined}
                  dangerouslySetInnerHTML={{ __html: rendered.html }}
                />
                {isAdmin && (
                  <div className="contact-actions-row">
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
                    <button className="btn btn-sm btn-ghost" onClick={() => handleEdit(item)}>
                      편집
                    </button>
                    <button
                      className="btn btn-sm btn-ghost btn-danger"
                      onClick={() => handleDelete(item.id)}
                    >
                      삭제
                    </button>
                  </div>
                )}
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
