import { useEdit } from '../edit/EditContext.jsx';
import { resolveTech } from '../tech/TechTag.jsx';
import './ToolMarquee.css';

// Adapted from the BrewedOps Motion Library "Logo marquee" snippet
// (https://brewedops.cloud/motionlibrary/?id=proof-logo-marquee).
// Two rows of the tools you use, scrolling in opposite directions.
// Editing a tool here changes it everywhere it appears on the site.
const TOOLS = ['VS Code', 'Visual Studio Community', 'Claude', 'Gemini', 'BrewedOps'];

function Row({ names, reverse }) {
  const { editing, techs, openTech } = useEdit();
  const items = names.map((n) => ({ name: n, ...resolveTech(n, techs) }));
  const loop = [...items, ...items];
  return (
    <div className="tool-marquee__row">
      <div className={`tool-marquee__track${reverse ? ' tool-marquee__track--rev' : ''}`}>
        {loop.map(({ name, label, Icon, imageSrc, color }, k) => (
          <span key={k} className="tool-chip">
            {imageSrc && <img className="tool-chip__img" src={imageSrc} alt="" />}
            {Icon && (
              <span className="tool-chip__icon" style={{ color }}>
                <Icon />
              </span>
            )}
            {label}
            {editing && (
              <button type="button" className="tag__edit" onClick={() => openTech(name)} aria-label={`Edit ${label}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
                </svg>
              </button>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ToolMarquee() {
  return (
    <div className="tool-marquee">
      <p className="tool-marquee__label">Tools I work with</p>
      <Row names={TOOLS} reverse={false} />
      <Row names={[...TOOLS].reverse()} reverse />
    </div>
  );
}
