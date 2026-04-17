import { useState } from 'react';
import { useDoc } from '../hooks/useDoc';
import { useAuthContext } from '../context/AuthContext';

const STATUS_LABEL = { open: '오픈', reserved: '예약됨', closed: '마감' };

const DEFAULT_DATA = {
  slots: [
    { id: '1', label: '슬롯 1', status: 'open', note: '' },
    { id: '2', label: '슬롯 2', status: 'open', note: '' },
    { id: '3', label: '슬롯 3', status: 'open', note: '' },
  ],
  waitlist: [],
  notice: '',
};

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function renderNotice(text) {
  return text.split('\n').map((line, i, arr) => (
    <span key={i}>
      {line.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
        part.startsWith('**') && part.endsWith('**')
          ? <strong key={j}>{part.slice(2, -2)}</strong>
          : part
      )}
      {i < arr.length - 1 && <br />}
    </span>
  ));
}

export default function SlotView() {
  const { data, save, loading } = useDoc('config', 'slots');
  const { isAdmin } = useAuthContext();
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [newName, setNewName] = useState('');

  const current = data || DEFAULT_DATA;
  const board = draft ?? current;

  const startEdit = () => {
    setDraft(deepClone(current));
    setSaveError('');
  };

  const cancelEdit = () => {
    setDraft(null);
    setSaveError('');
    setNewName('');
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError('');
    try {
      await save(draft);
      setDraft(null);
      setNewName('');
    } catch (e) {
      setSaveError('저장 실패: ' + e.message);
    }
    setSaving(false);
  };

  const setSlots = (slots) => setDraft((d) => ({ ...d, slots }));
  const setWaitlist = (waitlist) => setDraft((d) => ({ ...d, waitlist }));

  const updateSlotField = (idx, field, value) => {
    const slots = [...board.slots];
    slots[idx] = { ...slots[idx], [field]: value };
    setSlots(slots);
  };

  const addSlot = () => {
    const slots = [...board.slots, {
      id: Date.now().toString(),
      label: `슬롯 ${board.slots.length + 1}`,
      status: 'open',
      note: '',
    }];
    setSlots(slots);
  };

  const removeSlot = (idx) => setSlots(board.slots.filter((_, i) => i !== idx));

  const addToWaitlist = () => {
    const name = newName.trim();
    if (!name) return;
    setWaitlist([...board.waitlist, name]);
    setNewName('');
  };

  const removeFromWaitlist = (idx) => setWaitlist(board.waitlist.filter((_, i) => i !== idx));

  const isEditing = draft !== null;

  if (loading) return null;

  const openCount = board.slots.filter((s) => s.status === 'open').length;

  return (
    <div className="view active" id="view-slots">
      <div className="card content-card">
        <div className="slot-header-row">
          <div>
            <span className="label">SLOTS</span>
            <h1 className="page-title">작업 슬롯</h1>
            <p className="page-sub">
              {board.slots.length}개 중{' '}
              <strong style={{ color: openCount > 0 ? 'var(--text)' : 'var(--text-3)' }}>
                {openCount}개 오픈
              </strong>
              {board.waitlist.length > 0 && (
                <span style={{ color: 'var(--text-3)' }}> · 대기 {board.waitlist.length}명</span>
              )}
            </p>
          </div>
          {isAdmin && !isEditing && (
            <button className="btn btn-sm" onClick={startEdit}>편집</button>
          )}
        </div>

        {board.notice && (
          <div className="slot-notice">{renderNotice(board.notice)}</div>
        )}

        {/* Slot chips */}
        <div className="slot-row">
          {board.slots.map((slot, idx) => (
            <div key={slot.id} className={`slot-chip slot-${slot.status}`}>
              {isEditing ? (
                <>
                  <button className="slot-remove-btn" onClick={() => removeSlot(idx)} title="슬롯 제거">✕</button>
                  <input
                    className="slot-label-input"
                    value={slot.label}
                    onChange={(e) => updateSlotField(idx, 'label', e.target.value)}
                  />
                  <div className="slot-status-btns">
                    {['open', 'reserved', 'closed'].map((s) => (
                      <button
                        key={s}
                        className={`slot-status-btn slot-s-${s}${slot.status === s ? ' active' : ''}`}
                        onClick={() => updateSlotField(idx, 'status', s)}
                      >
                        {STATUS_LABEL[s]}
                      </button>
                    ))}
                  </div>
                  <input
                    className="slot-note-input"
                    placeholder="메모 (예: 예약자명)"
                    value={slot.note}
                    onChange={(e) => updateSlotField(idx, 'note', e.target.value)}
                  />
                </>
              ) : (
                <div className="slot-chip-inner">
                  <span className="slot-dot" />
                  <div>
                    <div className="slot-chip-label">{slot.label}</div>
                    {slot.note && <div className="slot-chip-note">{slot.note}</div>}
                    <div className="slot-chip-status">{STATUS_LABEL[slot.status]}</div>
                  </div>
                </div>
              )}
            </div>
          ))}
          {isEditing && (
            <button className="slot-add-btn" onClick={addSlot}>＋ 슬롯 추가</button>
          )}
        </div>

        {/* Waitlist */}
        {(board.waitlist.length > 0 || isEditing) && (
          <div className="slot-waitlist">
            <div className="section-header" style={{ marginBottom: 10 }}>
              <h2>대기 명단</h2>
            </div>
            {board.waitlist.length === 0 && (
              <p style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 10 }}>대기자 없음</p>
            )}
            <ol className="slot-waitlist-list">
              {board.waitlist.map((name, idx) => (
                <li key={idx} className="slot-waitlist-item">
                  <span>{name}</span>
                  {isEditing && (
                    <button
                      className="btn btn-sm btn-ghost btn-danger"
                      style={{ padding: '2px 6px' }}
                      onClick={() => removeFromWaitlist(idx)}
                    >✕</button>
                  )}
                </li>
              ))}
            </ol>
            {isEditing && (
              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                <input
                  placeholder="이름 입력 후 추가"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addToWaitlist()}
                  style={{ flex: 1 }}
                />
                <button className="btn btn-sm" onClick={addToWaitlist}>추가</button>
              </div>
            )}
          </div>
        )}

        {/* Notice edit */}
        {isEditing && (
          <div className="field" style={{ marginTop: 20 }}>
            <label>공지 문구</label>
            <textarea
              rows={2}
              placeholder="슬롯 관련 공지 (비우면 표시 안 됨)"
              value={draft.notice || ''}
              onChange={(e) => setDraft((d) => ({ ...d, notice: e.target.value }))}
            />
          </div>
        )}

        {/* Edit actions */}
        {isEditing && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 20 }}>
            {saveError && (
              <div style={{ fontSize: 12, color: 'var(--danger)', textAlign: 'right' }}>{saveError}</div>
            )}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn" onClick={cancelEdit} disabled={saving}>취소</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? '저장 중…' : '저장'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
