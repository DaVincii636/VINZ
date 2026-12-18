import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useToast } from '../toast/Toast.jsx';
import './AddProjectModal.css';

// Same look as the editing window: name, description, tags, and an optional link.
// Pictures are added afterwards, from the project's picture slots.
export default function AddProjectModal({ onClose, onCreate }) {
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [link, setLink] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = (event) => {
    event.preventDefault();
    if (!title.trim()) {
      toast.warning('Add a project name first.');
      return;
    }
    onCreate({
      title: title.trim(),
      description: description.trim(),
      tags: tags.trim(),
      link: link.trim(),
      images: [],
    });
    toast.success('Project added. Add its pictures, then press Save.');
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

          <label className="add-project__field">
            <span>Tech stack (comma separated)</span>
            <input type="text" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="React, Vite, CSS" />
          </label>

          <label className="add-project__field">
            <span>Link (optional)</span>
            <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" />
          </label>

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
