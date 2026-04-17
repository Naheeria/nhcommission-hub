import { useRef, useState, useEffect } from 'react';

const CANVAS_W = 440;
const CROP_W = 380;

export default function CropModal({ file, aspectRatio, onConfirm, onCancel }) {
  const canvasRef = useRef(null);
  const dragRef = useRef(null);
  const [img, setImg] = useState(null);
  const [minScale, setMinScale] = useState(1);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const cropW = CROP_W;
  const cropH = Math.round(cropW / aspectRatio);
  const canvasH = Math.max(cropH + 60, 180);

  const clamp = (ox, oy, s, image) => {
    if (!image) return { x: ox, y: oy };
    const hw = Math.max(0, (image.naturalWidth * s - cropW) / 2);
    const hh = Math.max(0, (image.naturalHeight * s - cropH) / 2);
    return {
      x: Math.min(hw, Math.max(-hw, ox)),
      y: Math.min(hh, Math.max(-hh, oy)),
    };
  };

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const ms = Math.max(cropW / image.naturalWidth, cropH / image.naturalHeight);
      setImg(image);
      setMinScale(ms);
      setScale(ms);
      setOffset({ x: 0, y: 0 });
      URL.revokeObjectURL(url);
    };
    image.onerror = () => URL.revokeObjectURL(url);
    image.src = url;
  }, [file, cropW, cropH]);

  useEffect(() => {
    if (!img || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = CANVAS_W * dpr;
    canvas.height = canvasH * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const cx = CANVAS_W / 2;
    const cy = canvasH / 2;
    const iw = img.naturalWidth * scale;
    const ih = img.naturalHeight * scale;
    ctx.drawImage(img, cx + offset.x - iw / 2, cy + offset.y - ih / 2, iw, ih);

    const x0 = cx - cropW / 2;
    const y0 = cy - cropH / 2;

    ctx.fillStyle = 'rgba(0,0,0,0.52)';
    ctx.fillRect(0, 0, CANVAS_W, y0);
    ctx.fillRect(0, y0 + cropH, CANVAS_W, canvasH);
    ctx.fillRect(0, y0, x0, cropH);
    ctx.fillRect(x0 + cropW, y0, CANVAS_W, cropH);

    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x0 + 0.5, y0 + 0.5, cropW - 1, cropH - 1);

    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 0.5;
    for (let i = 1; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(x0 + cropW * i / 3, y0); ctx.lineTo(x0 + cropW * i / 3, y0 + cropH); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x0, y0 + cropH * i / 3); ctx.lineTo(x0 + cropW, y0 + cropH * i / 3); ctx.stroke();
    }
  }, [img, scale, offset, cropW, cropH, canvasH]);

  const xy = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const ds = CANVAS_W / rect.width;
    const src = e.touches ? e.touches[0] : e;
    return {
      x: (src.clientX - rect.left) * ds,
      y: (src.clientY - rect.top) * ds,
    };
  };

  const onPD = (e) => {
    e.preventDefault();
    if (e.pointerId != null) canvasRef.current?.setPointerCapture(e.pointerId);
    const p = xy(e);
    dragRef.current = { sx: p.x - offset.x, sy: p.y - offset.y };
  };
  const onPM = (e) => {
    if (!dragRef.current) return;
    const p = xy(e);
    setOffset(clamp(p.x - dragRef.current.sx, p.y - dragRef.current.sy, scale, img));
  };
  const onPU = () => { dragRef.current = null; };

  const handleConfirm = () => {
    if (!img) return;
    const cx = CANVAS_W / 2;
    const cy = canvasH / 2;
    const x0 = cx - cropW / 2;
    const y0 = cy - cropH / 2;
    const iw = img.naturalWidth * scale;
    const ih = img.naturalHeight * scale;
    const ix = cx + offset.x - iw / 2;
    const iy = cy + offset.y - ih / 2;
    const outW = cropW * 2;
    const outH = cropH * 2;
    const r = outW / cropW;
    const out = document.createElement('canvas');
    out.width = outW;
    out.height = outH;
    out.getContext('2d').drawImage(img, (ix - x0) * r, (iy - y0) * r, iw * r, ih * r);
    out.toBlob((blob) => onConfirm(blob), 'image/jpeg', 0.88);
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 300, padding: 16,
    }}>
      <div style={{
        background: 'var(--card)', borderRadius: 'var(--radius)',
        overflow: 'hidden', width: '100%', maxWidth: CANVAS_W + 'px',
        boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
      }}>
        <div className="modal-head">
          <h2>이미지 자르기</h2>
          <button className="btn btn-ghost btn-icon" onClick={onCancel} aria-label="닫기">✕</button>
        </div>
        <div style={{ background: '#111', display: 'flex', justifyContent: 'center', overflow: 'hidden', cursor: 'grab' }}>
          {img
            ? (
              <canvas
                ref={canvasRef}
                style={{ display: 'block', width: '100%', maxWidth: CANVAS_W + 'px', touchAction: 'none' }}
                onPointerDown={onPD}
                onPointerMove={onPM}
                onPointerUp={onPU}
                onPointerCancel={onPU}
              />
            )
            : (
              <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', fontSize: 13 }}>
                로딩 중…
              </div>
            )
          }
        </div>
        {img && (
          <div style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: 11, color: 'var(--text-3)', flexShrink: 0 }}>크기</span>
            <input
              type="range"
              min={minScale}
              max={minScale * 3}
              step={minScale * 0.005}
              value={scale}
              onChange={(e) => {
                const s = parseFloat(e.target.value);
                setScale(s);
                setOffset(prev => clamp(prev.x, prev.y, s, img));
              }}
              style={{ flex: 1 }}
            />
          </div>
        )}
        <div className="modal-foot">
          <button className="btn" onClick={onCancel}>취소</button>
          <button className="btn btn-primary" onClick={handleConfirm} disabled={!img}>적용</button>
        </div>
      </div>
    </div>
  );
}
