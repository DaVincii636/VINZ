import {
  SiAnthropic, SiGooglegemini, SiVite, SiReact, SiJavascript, SiHtml5, SiCss, SiPhp, SiGithub,
} from 'react-icons/si';
import { VscVscode } from 'react-icons/vsc';
import { FaMicrosoft } from 'react-icons/fa';
import './TechTag.css';

// Placeholder marks for Neon and BrewedOps (no logo in the icon library).
// Replace with your own logo files later if you want the official ones.
function NeonIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M5 19V5l14 14V5" />
    </svg>
  );
}

function BrewedOpsIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" />
      <path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

// Every tool and tech you use. `keys` are the names people might type.
export const TECH = [
  { keys: ['vite'], label: 'Vite', Icon: SiVite, color: '#646CFF' },
  { keys: ['react'], label: 'React', Icon: SiReact, color: '#61DAFB' },
  { keys: ['javascript', 'js'], label: 'JavaScript', Icon: SiJavascript, color: '#F7DF1E' },
  { keys: ['html', 'html5'], label: 'HTML', Icon: SiHtml5, color: '#E34F26' },
  { keys: ['css', 'css3'], label: 'CSS', Icon: SiCss, color: '#1572B6' },
  { keys: ['neon'], label: 'Neon', Icon: NeonIcon, color: '#00E599' },
  { keys: ['php'], label: 'PHP', Icon: SiPhp, color: '#777BB4' },
  { keys: ['github'], label: 'GitHub', Icon: SiGithub, color: '#8B949E' },
  { keys: ['vs code', 'vscode', 'visual studio code'], label: 'VS Code', Icon: VscVscode, color: '#007ACC' },
  { keys: ['visual studio community', 'visual studio'], label: 'Visual Studio Community', Icon: FaMicrosoft, color: '#5C2D91' },
  { keys: ['claude'], label: 'Claude', Icon: SiAnthropic, color: '#D97757' },
  { keys: ['gemini'], label: 'Gemini', Icon: SiGooglegemini, color: '#8E75B2' },
  { keys: ['brewedops', 'brewed ops'], label: 'BrewedOps', Icon: BrewedOpsIcon, color: '#B5651D' },
];

// The tech options offered when adding a project
export const TECH_OPTIONS = ['Vite', 'React', 'JavaScript', 'HTML', 'CSS', 'Neon', 'PHP'];

export function findTech(name) {
  const key = name.trim().toLowerCase();
  return TECH.find((t) => t.keys.includes(key)) || null;
}

// A tag with its logo when we have one, plain text otherwise
export default function TechTag({ name }) {
  const tech = findTech(name);
  if (!tech) return <span className="tag">{name}</span>;
  const { Icon, label, color } = tech;
  return (
    <span className="tag tag--tech" title={label}>
      <span className="tag__icon" style={{ color }}>
        <Icon />
      </span>
      {label}
    </span>
  );
}
