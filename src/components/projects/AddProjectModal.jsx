import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useToast } from '../toast/Toast.jsx';
import { TECH_OPTIONS, findTech } from '../tech/TechTag.jsx';
import PictureSlots from './PictureSlots.jsx';
import './AddProjectModal.css';

// Name, description, tech (with logos), link, and the same picture slots as the project editor.
export default function AddProjectModal({ onClose, onCreate }) {
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [picked, setPicked] = useState([]);
  const [other, setOther] = useState('');
  const [link, setLink] = useState('');
  const [pics, setPics] = useState([]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const toggle = (name) =>
    setPicked((list) => (list.includes(name) ? list.filter((x) => x !== name) : [...list, name]));

  const submit = (event) => {
    event.preventDefault();
    if (!title.trim()) {
      toast.warning('Add a project name first.');
      return;
    }
    const tags = [...picked, ...other.split(',').map((s) => s.trim()).filter(Boolean)].join(', ');
    onCreate({
      title: title.trim(),
      description: description.trim(),
      tags,
      link: link.trim(),
      images: pics,
    });
    toast.success('Project added. Press Save to keep it.');
    onClose();
  };

  return createPortal(
    <div className="add-project__overlay" onClick={onClose} role="presentation">
      <div className="add-project__panel" role="dialog" aria-modal="true" aria-label="Add project" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="add-project__close" onClick={onClose} aria-label="Close">
          &times;
        </button>
        <h3 className="add-project__title">Add project</h3>

        <form className="add-project__form" onSubmit={submit} noValidate>
          <label className="add-project__field">
            <span>Project name <b>*</b></span>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Portfolio Website" />
          </label>

          <label className="add-project__field">
            <span>Description</span>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What it does and what you built" />
          </label>

          <div className="add-project__field">
            <span>Tech stack</span>
            <div className="add-project__chips">
              {TECH_OPTIONS.map((name) => {
                const tech = findTech(name);
                const on = picked.includes(name);
                const Icon = tech?.Icon;
                return (
                  <button
                    key={name}
                    type="button"
                    className={`add-project__chip${on ? ' is-on' : ''}`}
                    onClick={() => toggle(name)}
                    aria-pressed={on}
                  >
                    {Icon && (
                      <span className="add-project__chip-icon" style={{ color: tech.color }}>
                        <Icon />
                      </span>
                    )}
                    {name}
                  </button>
                );
              })}
            </div>
            <input type="text" value={other} onChange={(e) => setOther(e.target.value)} placeholder="Other tools, comma separated (optional)" />
          </div>

          <label className="add-project__field">
            <span>Link (optional)</span>
            <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" />
          </label>

          <div className="add-project__field">
            <span>Pictures {pics.length} of 5. Drag to reorder, click to crop.</span>
            <PictureSlots pics={pics} onChange={setPics} />
          </div>

          <div className="add-project__actions">
            <button type="button" className="add-project__cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="add-project__submit">Add project</button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
