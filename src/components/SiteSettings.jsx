import { useState, useEffect } from 'react';
import { useDoc } from '../hooks/useDoc';
import { collection, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { INITIAL_DATA } from '../seed';
import ImageUpload from './ImageUpload';

export default function SiteSettings({ open, onClose }) {
  const { data: settings, save } = useDoc('config', 'site');
  const [bannerUrl, setBannerUrl] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [siteName, setSiteName] = useState('');
  const [siteSub, setSiteSub] = useState('');
  const [saveError, setSaveError] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState('');

  useEffect(() => {
    if (open && settings) {
      setBannerUrl(settings.bannerUrl || '');
      setAvatarUrl(settings.avatarUrl || '');
      setSiteName(settings.siteName || 'Writing Commission');
      setSiteSub(settings.siteSub || '글 커미션 안내');
    } else if (open && !settings) {
      setBannerUrl('');
      setAvatarUrl('');
      setSiteName('Writing Commission');
      setSiteSub('글 커미션 안내');
    }
  }, [open, settings]);

  const handleSave = async () => {
    setSaveError('');
    try {
      await save({
        bannerUrl,
        avatarUrl,
        siteName: siteName.trim() || 'Writing Commission',
        siteSub: siteSub.trim(),
      });
      onClose();
    } catch (e) {
      console.error('[SiteSettings] save 실패:', e);
      setSaveError('저장 실패: ' + e.message);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    setSeedMsg('');
    try {
      let seeded = [];
      for (const col of ['guide', 'samples', 'contact']) {
        const snap = await getDocs(collection(db, col));
        if (snap.empty && INITIAL_DATA[col]) {
          for (let i = 0; i < INITIAL_DATA[col].length; i++) {
            await addDoc(collection(db, col), {
              ...INITIAL_DATA[col][i],
              order: Date.now() + i,
              updatedAt: serverTimestamp(),
            });
          }
          seeded.push(col);
        }
      }
      if (seeded.length === 0) {
        setSeedMsg('모든 컬렉션에 이미 데이터가 있습니다.');
      } else {
        setSeedMsg(`시딩 완료: ${seeded.join(', ')}`);
      }
    } catch (e) {
      setSeedMsg('시딩 실패: ' + e.message);
    }
    setSeeding(false);
  };

  return (
    <div
      className={`modal-backdrop${open ? ' open' : ''}`}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal">
        <div className="modal-head">
          <h2>사이트 설정</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </div>
        <div className="modal-body">
          <div className="field">
            <label>상단 배너 이미지</label>
            <ImageUpload
              value={bannerUrl}
              onChange={setBannerUrl}
              aspectRatio={4}
              hint="파일 선택 후 4:1 비율로 잘라낼 수 있습니다. (최대 10MB)"
            />
          </div>
          <div className="field">
            <label>프로필 아이콘 이미지</label>
            <ImageUpload
              value={avatarUrl}
              onChange={setAvatarUrl}
              aspectRatio={1}
              hint="파일 선택 후 1:1 비율로 잘라낼 수 있습니다. (최대 10MB)"
            />
          </div>
          <div className="field">
            <label>사이트 이름</label>
            <input
              type="text"
              placeholder="Writing Commission"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
            />
          </div>
          <div className="field">
            <label>사이트 부제</label>
            <input
              type="text"
              placeholder="글 커미션 안내"
              value={siteSub}
              onChange={(e) => setSiteSub(e.target.value)}
            />
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '20px 0' }} />
          <div className="field">
            <label>초기 데이터 시딩</label>
            <div className="field-hint" style={{ marginBottom: 8 }}>
              Firestore 컬렉션이 비어있을 때만 초기 샘플 데이터를 넣습니다.
            </div>
            <button className="btn btn-sm" onClick={handleSeed} disabled={seeding}>
              {seeding ? '처리 중...' : '초기 샘플 데이터 넣기'}
            </button>
            {seedMsg && (
              <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 6 }}>{seedMsg}</div>
            )}
          </div>
        </div>
        <div className="modal-foot" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
          {saveError && (
            <div style={{ fontSize: 12, color: 'var(--danger)', textAlign: 'center' }}>{saveError}</div>
          )}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn" onClick={onClose}>취소</button>
            <button className="btn btn-primary" onClick={handleSave}>저장</button>
          </div>
        </div>
      </div>
    </div>
  );
}
