import { useEffect, useRef, useState } from 'react';
import { useToast } from '../toast/Toast.jsx';
import { createPortal } from 'react-dom';
import { ICON_CATALOG, findTech } from './TechTag.jsx';
import './TechEditor.css';

// Change a tech tag's name and icon
export default function TechEditor({ name, current, onClose, onSave }) {
  const toast = useToast();
  const fileRef = useRef(null);
  const base = findTech(name);
  const [label, setLabel] = useState(current?.label || base?.label || name);
  const [iconId, setIconId] = useState(current ? current.iconId ?? '' : base?.iconId ?? '');
  const [imageSrc, setImageSrc] = useState(current?.imageSrc || '');

  const onLogoFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 500 * 1024) {
      toast.warning('That logo is too large. Use a file under 500 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImageSrc(String(reader.result));
    reader.onerror = () => toast.error('That file could not be read.');
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const save = () => {
    const item = ICON_CATALOG.find((i) => i.id === iconId);
    onSave({ label: label.trim() || name, iconId, color: item?.color || '', imageSrc });
  };

  return createPortal(
    <div className="tech-ed__overlay" onClick={onClose} role="presentation">
      <div className="tech-ed__panel" role="dialog" aria-modal="true" aria-label="Edit tech tag" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="tech-ed__close" onClick={onClose} aria-label="Close">
          &times;
        </button>
        <h3 className="tech-ed__title">Edit tag</h3>

        <label className="tech-ed__field">
          <span>Name</span>
          <input type="text" value={label} onChange={(e) => setLabel(e.target.value)} />
        </label>

        <div className="tech-ed__field">
          <span>Your logo (transparent PNG or SVG)</span>
          <div className="tech-ed__logo-row">
            {imageSrc && <img className="tech-ed__logo-preview" src={imageSrc} alt="" />}
            <button type="button" className="tech-ed__upload" onClick={() => fileRef.current?.click()}>
              {imageSrc ? 'Change logo' : 'Upload logo'}
            </button>
            {imageSrc && (
              <button type="button" className="tech-ed__upload" onClick={() => setImageSrc('')}>
                Remove logo
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/png,image/svg+xml,image/webp" hidden onChange={onLogoFile} />
          </div>
        </div>

        <div className="tech-ed__field">
          <span>Icon (used when there is no logo)</span>
          <div className="tech-ed__grid">
            <button type="button" className={`tech-ed__icon tech-ed__icon--none${iconId === '' ? ' is-on' : ''}`} onClick={() => setIconId('')} aria-pressed={iconId === ''}>
              None
            </button>
            {ICON_CATALOG.map(({ id, label: itemLabel, Icon, color }) => (
              <button
                key={id}
                type="button"
                className={`tech-ed__icon${iconId === id ? ' is-on' : ''}`}
                onClick={() => setIconId(id)}
                aria-pressed={iconId === id}
                aria-label={itemLabel}
                title={itemLabel}
              >
                <span style={{ color }}>
                  <Icon />
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="tech-ed__actions">
          <button type="button" className="tech-ed__cancel" onClick={onClose}>Cancel</button>
          <button type="button" className="tech-ed__save" onClick={save}>Save</button>
        </div>
      </div>
    </div>,
    document.body
  );
}
