import {
  SiAnthropic, SiGooglegemini, SiVite, SiReact, SiJavascript, SiHtml5, SiCss, SiPhp, SiGithub,
  SiNodedotjs, SiTypescript, SiTailwindcss, SiPostgresql, SiPrisma, SiExpress, SiGit, SiFigma,
} from 'react-icons/si';
import { VscVscode } from 'react-icons/vsc';
import { FaMicrosoft } from 'react-icons/fa';
import { useEdit } from '../edit/EditContext.jsx';
import './TechTag.css';

// Placeholder marks for Neon and BrewedOps (no logo in the icon library).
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

// Every icon you can choose from in the tech editor
export const ICON_CATALOG = [
  { id: 'vite', label: 'Vite', Icon: SiVite, color: '#646CFF' },
  { id: 'react', label: 'React', Icon: SiReact, color: '#61DAFB' },
  { id: 'javascript', label: 'JavaScript', Icon: SiJavascript, color: '#F7DF1E' },
  { id: 'typescript', label: 'TypeScript', Icon: SiTypescript, color: '#3178C6' },
  { id: 'html', label: 'HTML', Icon: SiHtml5, color: '#E34F26' },
  { id: 'css', label: 'CSS', Icon: SiCss, color: '#1572B6' },
  { id: 'tailwind', label: 'Tailwind CSS', Icon: SiTailwindcss, color: '#06B6D4' },
  { id: 'node', label: 'Node.js', Icon: SiNodedotjs, color: '#5FA04E' },
  { id: 'express', label: 'Express', Icon: SiExpress, color: '#8B8B8B' },
  { id: 'postgres', label: 'PostgreSQL', Icon: SiPostgresql, color: '#4169E1' },
  { id: 'prisma', label: 'Prisma', Icon: SiPrisma, color: '#2D3748' },
  { id: 'neon', label: 'Neon', Icon: NeonIcon, color: '#00E599' },
  { id: 'php', label: 'PHP', Icon: SiPhp, color: '#777BB4' },
  { id: 'git', label: 'Git', Icon: SiGit, color: '#F05032' },
  { id: 'github', label: 'GitHub', Icon: SiGithub, color: '#8B949E' },
  { id: 'figma', label: 'Figma', Icon: SiFigma, color: '#F24E1E' },
  { id: 'vscode', label: 'VS Code', Icon: VscVscode, color: '#007ACC' },
  { id: 'visualstudio', label: 'Visual Studio Community', Icon: FaMicrosoft, color: '#5C2D91' },
  { id: 'claude', label: 'Claude', Icon: SiAnthropic, color: '#D97757' },
  { id: 'gemini', label: 'Gemini', Icon: SiGooglegemini, color: '#8E75B2' },
  { id: 'brewedops', label: 'BrewedOps', Icon: BrewedOpsIcon, color: '#B5651D' },
];

// Names people might type, and the icon each one starts with
export const TECH = [
  { keys: ['vite'], label: 'Vite', iconId: 'vite' },
  { keys: ['react'], label: 'React', iconId: 'react' },
  { keys: ['javascript', 'js'], label: 'JavaScript', iconId: 'javascript' },
  { keys: ['html', 'html5'], label: 'HTML', iconId: 'html' },
  { keys: ['css', 'css3'], label: 'CSS', iconId: 'css' },
  { keys: ['neon'], label: 'Neon', iconId: 'neon' },
  { keys: ['php'], label: 'PHP', iconId: 'php' },
  { keys: ['github'], label: 'GitHub', iconId: 'github' },
  { keys: ['vs code', 'vscode', 'visual studio code'], label: 'VS Code', iconId: 'vscode' },
  { keys: ['visual studio community', 'visual studio'], label: 'Visual Studio Community', iconId: 'visualstudio' },
  { keys: ['claude'], label: 'Claude', iconId: 'claude' },
  { keys: ['gemini'], label: 'Gemini', iconId: 'gemini' },
  { keys: ['brewedops', 'brewed ops'], label: 'BrewedOps', iconId: 'brewedops' },
];

// The tech options offered when adding a project
export const TECH_OPTIONS = ['Vite', 'React', 'JavaScript', 'HTML', 'CSS', 'Neon', 'PHP'];

export function findTech(name) {
  const key = name.trim().toLowerCase();
  return TECH.find((t) => t.keys.includes(key)) || null;
}

// The label and icon to show, after your edits (saved in content.techs) are applied
export function resolveTech(name, techs = {}) {
  const key = name.trim().toLowerCase();
  const base = findTech(name);
  const override = techs[key];
  let iconId = base ? base.iconId : '';
  let label = base ? base.label : name.trim();
  if (override) {
    if (override.iconId !== undefined) iconId = override.iconId;
    if (override.label) label = override.label;
  }
  const item = ICON_CATALOG.find((i) => i.id === iconId);
  const imageSrc = override?.imageSrc || '';
  return { label, Icon: imageSrc ? null : item?.Icon, imageSrc, color: item?.color || 'var(--accent)' };
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
    </svg>
  );
}

// A tag with its icon. In edit mode, a pencil changes its name and icon.
export default function TechTag({ name }) {
  const { editing, techs, openTech } = useEdit();
  const { label, Icon, imageSrc, color } = resolveTech(name, techs);
  return (
    <span className={`tag${Icon || imageSrc ? ' tag--tech' : ''}`} title={label}>
      {imageSrc && <img className="tag__img" src={imageSrc} alt="" />}
      {Icon && (
        <span className="tag__icon" style={{ color }}>
          <Icon />
        </span>
      )}
      {label}
      {editing && (
        <button type="button" className="tag__edit" onClick={() => openTech(name.trim())} aria-label={`Edit ${label}`}>
          <PencilIcon />
        </button>
      )}
    </span>
  );
}
