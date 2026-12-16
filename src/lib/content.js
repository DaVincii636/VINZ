import { defaultContent } from '../data/portfolio.js';
import { createZip } from './zip.js';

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

function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

// Downloads one zip with everything that changed:
//   src/data/portfolio.js        the content (text, colors, links, projects)
//   public/projects/*.jpg        every picture, as a file
// Extract it over the project folder, then push to GitHub. Vercel publishes it.
export function exportSiteUpdate(content) {
  const files = [];
  const copy = JSON.parse(JSON.stringify(content));

  copy.projects = copy.projects.map((project, i) => {
    if (!project.images || project.images.length === 0) return project;
    const images = project.images.map((img, j) => {
      const match = img.src && /^data:(image\/[a-z+]+);base64,(.*)$/i.exec(img.src);
      if (!match) return img;
      const ext = match[1].includes('png') ? 'png' : 'jpg';
      const relative = `projects/project-${i + 1}-${j + 1}.${ext}`;
      files.push({ path: `public/${relative}`, bytes: base64ToBytes(match[2]) });
      return { ...img, src: `/${relative}` };
    });
    return { ...project, images };
  });

  const text = `export const defaultContent = ${JSON.stringify(copy, null, 2)};\n`;
  files.unshift({ path: 'src/data/portfolio.js', bytes: new TextEncoder().encode(text) });

  const blob = createZip(files);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'site-update.zip';
  link.click();
  URL.revokeObjectURL(url);
}
