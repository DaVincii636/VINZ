import { defaultContent } from '../data/portfolio.js';

export const STORAGE_KEY = 'vincent-portfolio-content';

// Returns a copy of obj with the value set at the given path, e.g. ['projects', 0, 'title']
export function setIn(obj, [key, ...rest], value) {
  const copy = Array.isArray(obj) ? [...obj] : { ...(obj || {}) };
  copy[key] = rest.length ? setIn(copy[key], rest, value) : value;
  return copy;
}

// Loads saved edits. Missing fields fall back to the defaults in portfolio.js.
export function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultContent;
    const saved = JSON.parse(raw);
    return {
      ...defaultContent,
      ...saved,
      profile: { ...defaultContent.profile, ...saved.profile },
      social: { ...defaultContent.social, ...saved.social },
    };
  } catch {
    return defaultContent;
  }
}

export function saveContent(content) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
    return true;
  } catch {
    return false;
  }
}

// Downloads the full content as portfolio.js, to replace src/data/portfolio.js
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
