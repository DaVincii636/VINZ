import { FONT_OPTIONS } from '../../lib/fonts.js';
import './EditContext.css';

export default function EditBar({ saving, onSave, onDiscard, onExport, onLogout, font, onFontChange }) {
  return (
    <div className="edit-bar" role="toolbar" aria-label="Edit mode">
      <span className="edit-bar__label">Edit mode</span>
      <label className="edit-bar__font">
        <span>Font</span>
        <select value={font} onChange={(e) => onFontChange(e.target.value)} disabled={saving}>
          {FONT_OPTIONS.map((f) => (
            <option key={f.id} value={f.id}>{f.label}</option>
          ))}
        </select>
      </label>
      <button type="button" className="edit-bar__btn edit-bar__btn--ghost" onClick={onDiscard} disabled={saving}>
        Discard
      </button>
      <button type="button" className="edit-bar__btn edit-bar__btn--ghost" onClick={onExport} disabled={saving}>
        Export backup
      </button>
      <button type="button" className="edit-bar__btn edit-bar__btn--ghost" onClick={onLogout} disabled={saving}>
        Log out
      </button>
      <button type="button" className="edit-bar__btn" onClick={onSave} disabled={saving}>
        {saving ? 'Saving...' : 'Save'}
      </button>
    </div>
  );
}
