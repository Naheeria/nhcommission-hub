import { useRef, useState } from 'react';
import CropModal from './CropModal';

const ACCEPTED = 'image/jpeg,image/png,image/gif,image/webp,image/svg+xml';
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * props:
 *   value       - 현재 이미지 data URL (string)
 *   onChange    - (dataUrl: string) => void
 *   hint        - 하단 안내 문구 (optional)
 *   aspectRatio - 숫자 (예: 16/9, 1, 4). 지정 시 크롭 모달 표시.
 */
export default function ImageUpload({ value, onChange, hint, aspectRatio }) {
  const inputRef = useRef(null);
  const [error, setError] = useState('');
  const [cropFile, setCropFile] = useState(null);

  /** Blob → base64 data URL */
  const blobToDataURL = (blob) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

  /** 이미지 압축 → base64 data URL → onChange 호출 */
  const processAndSave = async (blob) => {
    setError('');
    try {
      const dataUrl = await blobToDataURL(blob);
      // Firestore 문서 1MB 제한 주의 – 대략 700KB 이상이면 경고
      if (dataUrl.length > 700_000) {
        console.warn('[ImageUpload] 이미지 크기가 큽니다:', Math.round(dataUrl.length / 1024), 'KB');
      }
      onChange(dataUrl);
    } catch (err) {
      console.error('[ImageUpload] 변환 실패:', err);
      setError('이미지 변환에 실패했습니다.');
    }
  };

  // Client-side compression: resize to max 1920px and re-encode as JPEG
  const compress = (file) =>
    new Promise((resolve) => {
      if (file.type === 'image/gif' || file.type === 'image/svg+xml') {
        resolve(file);
        return;
      }
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const MAX_DIM = 1920;
        const scale = Math.min(1, MAX_DIM / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.naturalWidth * scale);
        canvas.height = Math.round(img.naturalHeight * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(resolve, 'image/jpeg', 0.88);
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_BYTES) {
      setError('파일 크기는 10MB 이하여야 합니다.');
      return;
    }
    e.target.value = '';
    setError('');
    if (aspectRatio) {
      setCropFile(file);
    } else {
      const blob = await compress(file);
      processAndSave(blob);
    }
  };

  const handleRemove = () => {
    onChange('');
    setError('');
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => inputRef.current?.click()}
        >
          파일 선택
        </button>
        {value && (
          <button
            type="button"
            className="btn btn-sm btn-ghost btn-danger"
            onClick={handleRemove}
          >
            제거
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
      {hint && <div className="field-hint" style={{ marginTop: 4 }}>{hint}</div>}
      {error && (
        <div style={{ fontSize: 11, color: 'var(--danger)', marginTop: 4, lineHeight: 1.7, whiteSpace: 'pre-line' }}>
          {error}
        </div>
      )}
      {value
        ? (
          <div className="field-preview" style={{ marginTop: 10 }}>
            <img
              src={value}
              alt=""
              onError={(e) => {
                e.target.parentElement.innerHTML =
                  '<span style="color:var(--danger);font-size:11px">이미지 로드 실패</span>';
              }}
            />
          </div>
        )
        : <div className="field-preview empty" style={{ marginTop: 10 }}>미리보기 없음</div>
      }
      {cropFile && (
        <CropModal
          file={cropFile}
          aspectRatio={aspectRatio}
          onConfirm={(blob) => { setCropFile(null); processAndSave(blob); }}
          onCancel={() => setCropFile(null)}
        />
      )}
    </div>
  );
}
