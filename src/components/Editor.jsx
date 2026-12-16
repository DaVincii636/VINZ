import './Editor.css';

function Field({ label, value, onChange, multiline = false, type = 'text' }) {
  return (
    <label className="ed__field">
      <span>{label}</span>
      {multiline ? (
        <textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

// Downloads the whole content as a portfolio.js file you can drop into src/data/
export function downloadContentFile(content) {
  const text = `export const defaultContent = ${JSON.stringify(content, null, 2)};\n`;
  const blob = new Blob([text], { type: 'text/javascript' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'portfolio.js';
  link.click();
  URL.revokeObjectURL(url);
}

export default function Editor({ content, onChange, onSave, onDiscard, onClose }) {
  const setProfile = (key, value) =>
    onChange({ ...content, profile: { ...content.profile, [key]: value } });

  const setProject = (index, key, value) =>
    onChange({
      ...content,
      projects: content.projects.map((p, i) => (i === index ? { ...p, [key]: value } : p)),
    });

  const setService = (index, key, value) =>
    onChange({
      ...content,
      services: content.services.map((s, i) => (i === index ? { ...s, [key]: value } : s)),
    });

  const setSocial = (key, value) =>
    onChange({ ...content, social: { ...(content.social || {}), [key]: value } });

  return (
    <aside className="ed" role="dialog" aria-label="Site content editor">
      <header className="ed__head">
        <h2>Edit site content</h2>
        <button className="ed__close" onClick={onClose} aria-label="Close editor">&times;</button>
      </header>

      <div className="ed__body">
        <section className="ed__section">
          <h3>Profile</h3>
          <Field label="Full name" value={content.profile.name} onChange={(v) => setProfile('name', v)} />
          <Field label="Short name (sidebar)" value={content.profile.shortName} onChange={(v) => setProfile('shortName', v)} />
          <Field label="Initials" value={content.profile.initials} onChange={(v) => setProfile('initials', v)} />
          <Field label="Title" value={content.profile.title} onChange={(v) => setProfile('title', v)} />
          <Field label="Tagline (hero)" value={content.profile.tagline} onChange={(v) => setProfile('tagline', v)} />
          <Field label="About" value={content.profile.about} multiline onChange={(v) => setProfile('about', v)} />
          <Field label="Email" type="email" value={content.profile.email} onChange={(v) => setProfile('email', v)} />
        </section>

        {content.projects.map((project, i) => (
          <section className="ed__section" key={i}>
            <h3>Project {i + 1}</h3>
            <Field label="Title" value={project.title} onChange={(v) => setProject(i, 'title', v)} />
            <Field label="Description" value={project.description} multiline onChange={(v) => setProject(i, 'description', v)} />
            <Field label="Tags (comma separated)" value={project.tags} onChange={(v) => setProject(i, 'tags', v)} />
            <Field label="Link (optional)" value={project.link} onChange={(v) => setProject(i, 'link', v)} />
          </section>
        ))}

        {content.services.map((service, i) => (
          <section className="ed__section" key={i}>
            <h3>Service {i + 1}</h3>
            <Field label="Title" value={service.title} onChange={(v) => setService(i, 'title', v)} />
            <Field label="Detail" value={service.detail} multiline onChange={(v) => setService(i, 'detail', v)} />
          </section>
        ))}

        <section className="ed__section">
          <h3>Social links</h3>
          <p className="ed__hint">Leave a link empty to hide its icon.</p>
          <Field label="Facebook URL" type="url" value={(content.social || {}).facebook || ''} onChange={(v) => setSocial('facebook', v)} />
          <Field label="LinkedIn URL" type="url" value={(content.social || {}).linkedin || ''} onChange={(v) => setSocial('linkedin', v)} />
          <Field label="Discord URL" type="url" value={(content.social || {}).discord || ''} onChange={(v) => setSocial('discord', v)} />
        </section>

        <section className="ed__section">
          <h3>Skills and contact</h3>
          <Field label="Skills (comma separated)" value={content.skills} multiline onChange={(v) => onChange({ ...content, skills: v })} />
          <Field label="Contact text" value={content.contactText} multiline onChange={(v) => onChange({ ...content, contactText: v })} />
        </section>
      </div>

      <footer className="ed__actions">
        <button className="ed__btn ed__btn--ghost" onClick={onDiscard}>Discard</button>
        <button className="ed__btn ed__btn--ghost" onClick={() => downloadContentFile(content)}>Export file</button>
        <button className="ed__btn" onClick={onSave}>Save</button>
      </footer>
    </aside>
  );
}
