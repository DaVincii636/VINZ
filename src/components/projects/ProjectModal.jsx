import { useEffect } from 'react';
import { normalizeImages, pictureStyle, frameStyle } from '../../lib/images.js';
import './ProjectModal.css';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const pics = normalizeImages(project.images || []);
  const tags = project.tags.split(',').map((t) => t.trim()).filter(Boolean);

  return (
    <div className="proj-modal__overlay" onClick={onClose} role="presentation">
      <div className="proj-modal__panel" role="dialog" aria-modal="true" aria-label={project.title} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="proj-modal__close" onClick={onClose} aria-label="Close">
          &times;
        </button>
        <h3 className="proj-modal__title">{project.title}</h3>

        {pics.length > 0 && (
          <div className="proj-modal__gallery">
            {pics.map((p, k) => (
              <div key={k} className="proj-modal__shot" style={frameStyle(p)}>
                <img src={p.src} alt="" style={pictureStyle(p)} />
              </div>
            ))}
          </div>
        )}

        <p className="proj-modal__desc">{project.description}</p>
        <div className="proj-modal__tags">
          {tags.map((t) => (
            <span key={t} className="tag">{t}</span>
          ))}
        </div>
        {project.link && (
          <a className="button proj-modal__visit" href={project.link} target="_blank" rel="noreferrer">
            Visit project
          </a>
        )}
      </div>
    </div>
  );
}
