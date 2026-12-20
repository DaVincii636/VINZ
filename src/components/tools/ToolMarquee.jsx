import { useEdit } from '../edit/EditContext.jsx';
import { resolveTech } from '../tech/TechTag.jsx';
import './ToolMarquee.css';

// Adapted from the BrewedOps Motion Library "Logo marquee" snippet
// (https://brewedops.cloud/motionlibrary/?id=proof-logo-marquee).
// Two rows of the tools you use, scrolling in opposite directions.
const TOOLS = ['VS Code', 'Visual Studio Community', 'Claude', 'Gemini', 'BrewedOps'];

function Row({ names, reverse }) {
  const { techs } = useEdit();
  const items = names.map((n) => resolveTech(n, techs));
  const loop = [...items, ...items];
  return (
    <div className="tool-marquee__row">
      <div className={`tool-marquee__track${reverse ? ' tool-marquee__track--rev' : ''}`}>
        {loop.map(({ label, Icon, color }, k) => (
          <span key={k} className="tool-chip">
            {Icon && (
              <span className="tool-chip__icon" style={{ color }}>
                <Icon />
              </span>
            )}
            {label}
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
