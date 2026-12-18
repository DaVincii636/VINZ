import { useState } from 'react';
import Reveal from '../components/motion/Reveal.jsx';
import PhotoMarquee from '../components/motion/PhotoMarquee.jsx';
import ProjectPictures from '../components/projects/ProjectPictures.jsx';
import ProjectModal from '../components/projects/ProjectModal.jsx';
import ProjectCarousel from '../components/projects/ProjectCarousel.jsx';
import AddProjectModal from '../components/projects/AddProjectModal.jsx';
import BusinessCard from '../components/card/BusinessCard.jsx';
import { useEdit, EditableText } from '../components/edit/EditContext.jsx';
import { normalizeImages } from '../lib/images.js';
import { FolderIcon, UserIcon, CodeIcon, LayersIcon, MailIcon } from '../components/icons/Icons.jsx';
import './Home.css';

const splitList = (text) => text.split(',').map((t) => t.trim()).filter(Boolean);

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function Home({ content }) {
  const { editing, updateField } = useEdit();
  const [openIndex, setOpenIndex] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const { profile, projects, services, skills, contactText } = content;
  const allPictures = projects.flatMap((p) => normalizeImages(p.images || []));
  const openProject = !editing && openIndex !== null ? projects[openIndex] : null;

  return (
    <div className="home">
      <Reveal as="section" id="home" className="hero">
        <EditableText as="p" className="eyebrow" path={['profile', 'title']} value={profile.title} />
        <EditableText as="h1" className="hero__title" path={['profile', 'tagline']} value={profile.tagline} />
        <PhotoMarquee images={allPictures} />
      </Reveal>

      <div className="bento">
        <Reveal as="section" id="projects" className="card card--wide">
          <header className="card__head">
            <span className="card__icon"><FolderIcon /></span>
            <h2>Projects</h2>
            {editing && (
              <button type="button" className="add-project-btn" onClick={() => setAddOpen(true)}>
                + Add project
              </button>
            )}
          </header>
          <div className="project-grid">
            {projects.map((p, i) => (
              <article key={i} className="project">
                <EditableText as="h3" path={['projects', i, 'title']} value={p.title} />
                <ProjectCarousel images={normalizeImages(p.images || [])} hue={212 + ((i * 23) % 60)} onOpen={() => !editing && setOpenIndex(i)} />
                <EditableText as="p" multiline path={['projects', i, 'description']} value={p.description} />
                <div className="project__foot">
                  {editing ? (
                    <EditableText as="p" className="tags-edit" path={['projects', i, 'tags']} value={p.tags} />
                  ) : (
                    <div className="tags">
                      {splitList(p.tags).map((t) => (
                        <span key={t} className="tag">{t}</span>
                      ))}
                    </div>
                  )}
                </div>
                {editing && (
                  <p className="link-edit">
                    <span>Link</span>
                    <EditableText as="span" path={['projects', i, 'link']} value={p.link || ''} />
                  </p>
                )}
                <ProjectPictures index={i} images={p.images || []} />
              </article>
            ))}
          </div>
        </Reveal>

        <Reveal as="section" id="services" className="card card--wide" delay={80}>
          <header className="card__head">
            <span className="card__icon"><LayersIcon /></span>
            <h2>Services</h2>
          </header>
          <ul className="services">
            {services.map((s, i) => (
              <li key={i}>
                <span className="services__num">0{i + 1}</span>
                <div>
                  <EditableText as="strong" path={['services', i, 'title']} value={s.title} />
                  <EditableText as="p" multiline path={['services', i, 'detail']} value={s.detail} />
                </div>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal as="section" className="card" delay={160}>
          <header className="card__head">
            <span className="card__icon"><CodeIcon /></span>
            <h2>Skills</h2>
          </header>
          {editing ? (
            <EditableText as="p" className="tags-edit" path={['skills']} value={skills} />
          ) : (
            <div className="tags">
              {splitList(skills).map((s) => (
                <span key={s} className="tag">{s}</span>
              ))}
            </div>
          )}
        </Reveal>

        <Reveal as="section" id="about" className="card" delay={80}>
          <header className="card__head">
            <span className="card__icon"><UserIcon /></span>
            <h2>About</h2>
          </header>
          <EditableText as="p" multiline path={['profile', 'about']} value={profile.about} />
        </Reveal>

        <Reveal as="section" id="contact" className="card card--full" delay={80}>
          <header className="card__head">
            <span className="card__icon"><MailIcon /></span>
            <h2>Contact</h2>
          </header>
          <EditableText as="p" multiline path={['contactText']} value={contactText} />
          <BusinessCard profile={profile} />
        </Reveal>
      </div>

      {openProject && <ProjectModal project={openProject} onClose={() => setOpenIndex(null)} />}
      {addOpen && (
        <AddProjectModal
          onClose={() => setAddOpen(false)}
          onCreate={(project) => updateField(['projects'], [...projects, project])}
        />
      )}

      <footer className="footer">
        <p>&copy; {new Date().getFullYear()} {profile.name}</p>
      </footer>
    </div>
  );
}
