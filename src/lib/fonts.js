// Font choices for the site. Poppins is the default.
// Google Fonts are loaded in styles/global.css.
export const FONT_OPTIONS = [
  { id: 'poppins', label: 'Poppins', stack: "'Poppins', system-ui, sans-serif" },
  { id: 'montserrat', label: 'Montserrat', stack: "'Montserrat', system-ui, sans-serif" },
  { id: 'inter', label: 'Inter', stack: "'Inter', system-ui, sans-serif" },
  { id: 'outfit', label: 'Outfit', stack: "'Outfit', system-ui, sans-serif" },
  { id: 'dmsans', label: 'DM Sans', stack: "'DM Sans', system-ui, sans-serif" },
  { id: 'system', label: 'System default', stack: "system-ui, -apple-system, 'Segoe UI', sans-serif" },
];

export const DEFAULT_FONT = 'poppins';

export function fontStack(id) {
  const match = FONT_OPTIONS.find((f) => f.id === id);
  return (match || FONT_OPTIONS[0]).stack;
}
