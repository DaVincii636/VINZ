import { useEffect, useState } from 'react';
import { HomeIcon, FolderIcon, LayersIcon, UserIcon, MailIcon } from '../icons/Icons.jsx';
import './MobileNav.css';

// Adapted from the BrewedOps Motion Library "Expanding label tab" snippet
// (https://brewedops.cloud/motionlibrary/?id=mobile-nav-expand-label).
// Shown on phones and tablets. The active tab's label expands.
const navIcons = {
  home: HomeIcon,
  projects: FolderIcon,
  services: LayersIcon,
  about: UserIcon,
  contact: MailIcon,
};

export default function MobileNav({ nav }) {
  const [active, setActive] = useState(nav[0]?.id || 'home');

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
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

  const goTo = (event, id) => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setActive(id);
  };

  return (
    <nav className="mnav" aria-label="Main">
      {nav.map((item) => {
        const Icon = navIcons[item.id];
        const on = active === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            onClick={(e) => goTo(e, item.id)}
            className={`mnav__tab${on ? ' on' : ''}`}
            aria-current={on ? 'page' : undefined}
          >
            {Icon && <Icon />}
            <span className="mnav__label">
              <span>
                <b>{item.label}</b>
              </span>
            </span>
          </a>
        );
      })}
    </nav>
  );
}
