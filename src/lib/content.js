import { createZip } from './zip.js';

// Returns a copy of obj with the value set at the given path, e.g. ['projects', 0, 'title']
export function setIn(obj, [key, ...rest], value) {
  const copy = Array.isArray(obj) ? [...obj] : { ...(obj || {}) };
  copy[key] = rest.length ? setIn(copy[key], rest, value) : value;
  return copy;
}

function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

// Backup download: the content file and every picture as a file, for the project folder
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
