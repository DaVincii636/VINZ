const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': 'true',
  focusable: 'false',
};

export function HomeIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

export function FolderIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z" />
    </svg>
  );
}

export function LayersIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="m12 3 9 5-9 5-9-5z" />
      <path d="m3 13 9 5 9-5" />
    </svg>
  );
}

export function UserIcon(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </svg>
  );
}

export function CodeIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="m8 8-4 4 4 4" />
      <path d="m16 8 4 4-4 4" />
      <path d="m14 5-4 14" />
    </svg>
  );
}

export function MailIcon(props) {
  return (
    <svg {...base} {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

export function FacebookIcon(props) {
  return (
    <svg {...base} fill="currentColor" stroke="none" {...props}>
      <circle cx="12" cy="12" r="10" />
      <path style={{ fill: 'var(--card)' }} d="M13.1 17.6v-4.4h1.5l.2-1.7h-1.7V10.5c0-.5.1-.9.9-.9h.9V8.1c-.2 0-.8-.1-1.5-.1-1.5 0-2.5.9-2.5 2.5v1.4H9.9v1.7h1.5v4.4z" />
    </svg>
  );
}

export function LinkedInIcon(props) {
  return (
    <svg {...base} fill="currentColor" stroke="none" {...props}>
      <rect x="2" y="2" width="20" height="20" rx="4" />
      <rect style={{ fill: 'var(--card)' }} x="6.4" y="9.9" width="2.4" height="7.6" />
      <circle style={{ fill: 'var(--card)' }} cx="7.6" cy="7.3" r="1.4" />
      <path style={{ fill: 'var(--card)' }} d="M10.8 9.9h2.2v1.1c.4-.7 1.2-1.3 2.4-1.3 2.3 0 2.7 1.5 2.7 3.4v4.4h-2.4v-3.9c0-.9 0-2.1-1.3-2.1s-1.5 1-1.5 2v4h-2.3z" />
    </svg>
  );
}

export function DiscordIcon(props) {
  return (
    <svg {...base} fill="currentColor" stroke="none" {...props}>
      <path d="M7.4 7.1c1.4-.6 2.9-1 4.6-1s3.2.4 4.6 1c1 1.6 1.5 3.4 1.6 5.5-1.1.9-2.3 1.4-3.4 1.7l-.8-1.2c.5-.2 1-.4 1.4-.7-.2-.2-.5-.3-.7-.4-1.8.8-4.5.8-6.3 0-.2.1-.5.2-.7.4.4.3.9.5 1.4.7l-.8 1.2c-1.1-.3-2.3-.8-3.4-1.7.1-2.1.6-3.9 1.6-5.5z" />
      <circle style={{ fill: 'var(--card)' }} cx="9.7" cy="12.2" r="1.1" />
      <circle style={{ fill: 'var(--card)' }} cx="14.3" cy="12.2" r="1.1" />
    </svg>
  );
}

export function MoonIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}

export function SunIcon(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}
