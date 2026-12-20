import { useEffect, useState } from 'react';
import { normalizeImages, pictureStyle } from '../../lib/images.js';
import './ProjectModal.css';
import TechTag from '../tech/TechTag.jsx';

// Big picture on top, a thumbnail strip underneath. Click a thumbnail to switch.
export default function ProjectModal({ project, onClose }) {
  const pics = normalizeImages(project.images || []);
  const count = pics.length;
  const [n, setN] = useState(0);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && count) setN((v) => (v + 1) % count);
      if (e.key === 'ArrowLeft' && count) setN((v) => (v - 1 + count) % count);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, count]);

  const tags = project.tags.split(',').map((t) => t.trim()).filter(Boolean);
  const current = pics[n];

  return (
    <div className="proj-modal__overlay" onClick={onClose} role="presentation">
      <div className="proj-modal__panel" role="dialog" aria-modal="true" aria-label={project.title} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="proj-modal__close" onClick={onClose} aria-label="Close">
          &times;
        </button>
        <h3 className="proj-modal__title">{project.title}</h3>

        {current && (
          <div
            className="proj-modal__stage"
            style={{ width: `min(100%, calc(50vh * ${current.ratio || 4 / 3}))`, aspectRatio: `${current.ratio || 4 / 3}` }}
          >
            <img src={current.src} alt="" draggable={false} style={pictureStyle(current)} />
          </div>
        )}

        {count > 1 && (
          <div className="proj-modal__strip" style={{ '--count': count }}>
            <i className="proj-modal__ind" style={{ '--n': n }} aria-hidden="true" />
            {pics.map((p, j) => (
              <button key={j} type="button" className="proj-modal__thumb" onClick={() => setN(j)} aria-label={`Picture ${j + 1}`} aria-pressed={j === n}>
                <img src={p.src} alt="" draggable={false} style={{ objectFit: 'contain' }} />
              </button>
            ))}
          </div>
        )}

        <p className="proj-modal__desc">{project.description}</p>
        <div className="proj-modal__tags">
          {tags.map((t) => (
            <TechTag key={t} name={t} />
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
