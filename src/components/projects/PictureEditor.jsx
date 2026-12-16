import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { pictureStyle, frameStyle, MAX_PICTURES } from '../../lib/images.js';
import './PictureEditor.css';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Opens when a picture is clicked. The frame matches the picture's own proportions.
export default function PictureEditor({
  pics, index, onSelect, onUpdate, onMove, onRemove, onAddFiles, onClose,
  showStrip = true, removeLabel = 'Remove picture',
}) {
  const inputRef = useRef(null);
  const drag = useRef(null);
  const current = pics[index];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (!showStrip) return;
      if (e.key === 'ArrowRight' && index < pics.length - 1) onSelect(index + 1);
      if (e.key === 'ArrowLeft' && index > 0) onSelect(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, pics.length, onClose, onSelect, showStrip]);

  const setZoom = (zoom) => onUpdate(index, { zoom: clamp(Math.round(zoom * 100) / 100, 1, 3) });

  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { px: e.clientX, py: e.clientY, x: current.x, y: current.y };
  };

  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const sensitivity = 100 / Math.max(current.zoom - 1, 0.05);
    const x = clamp(d.x - ((e.clientX - d.px) / rect.width) * sensitivity, 0, 100);
    const y = clamp(d.y - ((e.clientY - d.py) / rect.height) * sensitivity, 0, 100);
    onUpdate(index, { x: Math.round(x), y: Math.round(y) });
  };

  const endDrag = () => {
    drag.current = null;
  };

  const onWheel = (e) => setZoom(current.zoom + (e.deltaY < 0 ? 0.1 : -0.1));

  const resetCrop = () => onUpdate(index, { x: 50, y: 50, zoom: 1 });

  const cells = Array.from({ length: MAX_PICTURES }, (_, j) => pics[j] || null);

  const dropOn = (e, j) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('text/plain');
    if (raw !== '') onMove(Number(raw), j);
  };

  // The frame keeps the picture's proportions and fits the screen
  const stageStyle = {
    ...frameStyle(current),
    width: `min(100%, calc(60vh * ${current.ratio || 4 / 3}))`,
    margin: '0 auto',
  };

  return createPortal(
    <div className="pe__overlay" onClick={onClose} role="presentation">
      <div className="pe__panel" role="dialog" aria-modal="true" aria-label="Edit picture" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="pe__close" onClick={onClose} aria-label="Close">
          &times;
        </button>

        <div
          className="pe__stage"
          style={stageStyle}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onWheel={onWheel}
        >
          <img src={current.src} alt="" draggable={false} style={pictureStyle(current)} />
        </div>
        <p className="pe__hint">Drag to move inside the picture. Scroll or use the buttons to zoom. 100% shows the whole picture.</p>

        <div className="pe__zoom">
          <button type="button" onClick={() => setZoom(current.zoom - 0.25)} disabled={current.zoom <= 1} aria-label="Zoom out">
            &minus;
          </button>
          <span>{Math.round(current.zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom(current.zoom + 0.25)} disabled={current.zoom >= 3} aria-label="Zoom in">
            +
          </button>
          <button type="button" onClick={resetCrop}>Show whole picture</button>
        </div>

        {showStrip && (
          <div className="pe__strip">
            <i className="pe__ind" style={{ '--n': index }} aria-hidden="true" />
            {cells.map((slot, j) =>
              slot ? (
                <button
                  key={j}
                  type="button"
                  draggable
                  className="pe__cell"
                  onClick={() => onSelect(j)}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', String(j));
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => dropOn(e, j)}
                  aria-label={`Picture ${j + 1}`}
                >
                  <img src={slot.src} alt="" draggable={false} style={{ objectFit: 'contain' }} />
                </button>
              ) : (
                <button
                  key={j}
                  type="button"
                  className="pe__cell pe__cell--empty"
                  onClick={() => inputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => dropOn(e, j)}
                  aria-label="Add picture"
                >
                  +
                </button>
              )
            )}
          </div>
        )}

        {showStrip && (
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              const files = Array.from(e.target.files || []);
              e.target.value = '';
              onAddFiles(files);
            }}
          />
        )}

        <div className="pe__actions">
          <button type="button" className="pe__remove" onClick={() => onRemove(index)}>
            {removeLabel}
          </button>
          {showStrip && (
            <div className="pe__moves">
              <button type="button" onClick={() => onMove(index, index - 1)} disabled={index === 0}>
                Move earlier
              </button>
              <button type="button" onClick={() => onMove(index, index + 1)} disabled={index === pics.length - 1}>
                Move later
              </button>
            </div>
          )}
          <button type="button" className="pe__done" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
