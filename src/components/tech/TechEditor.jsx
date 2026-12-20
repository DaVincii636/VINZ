import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ICON_CATALOG, findTech } from './TechTag.jsx';
import './TechEditor.css';

// Change a tech tag's name and icon
export default function TechEditor({ name, current, onClose, onSave }) {
  const base = findTech(name);
  const [label, setLabel] = useState(current?.label || base?.label || name);
  const [iconId, setIconId] = useState(current ? current.iconId ?? '' : base?.iconId ?? '');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const save = () => {
    const item = ICON_CATALOG.find((i) => i.id === iconId);
    onSave({ label: label.trim() || name, iconId, color: item?.color || '' });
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
          <span>Icon</span>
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
