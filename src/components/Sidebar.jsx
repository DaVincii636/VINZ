import { useEffect, useState } from 'react';
import { FaFacebook, FaLinkedin, FaDiscord } from 'react-icons/fa';
import { HomeIcon, FolderIcon, LayersIcon, UserIcon, MailIcon, MoonIcon, SunIcon } from './icons/Icons.jsx';
import { useEdit, EditableText } from './edit/EditContext.jsx';
import ProfilePhoto from './profile/ProfilePhoto.jsx';
import './Sidebar.css';

const COLLAPSE_KEY = 'vincent-portfolio-sidebar-collapsed';

const navIcons = {
  home: HomeIcon,
  projects: FolderIcon,
  services: LayersIcon,
  about: UserIcon,
  contact: MailIcon,
};

const socialLinks = [
  { key: 'facebook', label: 'Facebook', Icon: FaFacebook },
  { key: 'linkedin', label: 'LinkedIn', Icon: FaLinkedin },
  { key: 'discord', label: 'Discord', Icon: FaDiscord },
];

function ToggleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M9 4v16" />
    </svg>
  );
}

export default function Sidebar({ content, theme, onToggleTheme }) {
  const { profile, nav } = content;
  const social = content.social || {};
  const { editing } = useEdit();
  const [active, setActive] = useState('home');
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(COLLAPSE_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0');
    } catch {
      /* collapsed state resets on reload */
    }
  }, [collapsed]);

  // Scrollspy: highlight the nav link for the section in view
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const sections = nav.map((item) => document.getElementById(item.id)).filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [nav]);

  // Smooth scroll to the section
  const goTo = (event, id) => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setActive(id);
  };

  const isDark = theme === 'dark';
  const logo = isDark ? '/logo-white-v3.png' : '/logo-black-v3.png';
  const shownSocial = editing ? socialLinks : socialLinks.filter((l) => social[l.key]);

  return (
    <aside className={`sidebar${collapsed ? ' sidebar--collapsed' : ''}`}>
      {/* Logo on the left, collapse button on the right. When collapsed, the button replaces the logo on hover. */}
      <div className="sidebar__top">
        <div className="sidebar__brand">
          <img className="sidebar__logo" src={logo} alt="" />
          <button
            type="button"
            className="sidebar__toggle"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <ToggleIcon />
          </button>
        </div>
      </div>

      <div className="sidebar__profile">
        <ProfilePhoto photo={profile.photo} />
        <EditableText as="h2" className="sidebar__name" path={['profile', 'shortName']} value={profile.shortName} />
        <EditableText as="p" className="sidebar__title" path={['profile', 'title']} value={profile.title} />
      </div>

      <div className="sidebar__social">
        {shownSocial.map(({ key, label, Icon }) => {
          const hasLink = Boolean(social[key]);
          const className = `social-btn${hasLink ? '' : ' social-btn--empty'}`;
          return editing ? (
            <span key={key} className={className} title={label}>
              <Icon />
            </span>
          ) : (
            <a key={key} href={social[key]} target="_blank" rel="noreferrer" aria-label={label} title={label} className={className}>
              <Icon />
            </a>
          );
        })}
        <button
          type="button"
          className="social-btn"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Light mode' : 'Dark mode'}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>

      {editing && (
        <div className="social-edit">
          {socialLinks.map(({ key, label }) => (
            <div className="social-edit__row" key={key}>
              <span className="social-edit__label">{label} link</span>
              <EditableText as="span" className="social-edit__value" path={['social', key]} value={social[key] || ''} />
            </div>
          ))}
        </div>
      )}

      <nav className="sidebar__nav" aria-label="Main">
        {nav.map((item) => {
          const Icon = navIcons[item.id];
          const isActive = active === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => goTo(e, item.id)}
              className={`sidebar__link${isActive ? ' sidebar__link--active' : ''}`}
              aria-current={isActive ? 'true' : undefined}
              title={item.label}
            >
              {Icon && <Icon />}
              <span className="sidebar__label">{item.label}</span>
            </a>
          );
        })}
      </nav>
    </aside>
  );
}
