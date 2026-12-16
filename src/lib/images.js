// Each project can hold up to this many pictures.
export const MAX_PICTURES = 5;

// Resizes a picture (to fit within maxSize pixels) and returns it as a JPEG data URL,
// plus its original width-to-height ratio, so frames can match it without cropping.
export function compressImage(file, maxSize = 900, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read failed'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('decode failed'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve({
          src: canvas.toDataURL('image/jpeg', quality),
          ratio: Math.round((img.width / img.height) * 1000) / 1000,
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// Older saved pictures are plain strings or have no ratio. They get the defaults.
// x and y (0 to 100) are the crop position. zoom (1 to 3) is the crop zoom. 1 shows the whole picture.
export function normalizeImages(list = []) {
  return list.map((item) =>
    typeof item === 'string'
      ? { src: item, x: 50, y: 50, zoom: 1, ratio: 4 / 3 }
      : { x: 50, y: 50, zoom: 1, ratio: 4 / 3, ...item }
  );
}

// Moves and zooms the picture so the saved crop is what shows.
export function pictureStyle(p) {
  const zoom = p.zoom || 1;
  const tx = ((50 - p.x) / 50) * (zoom - 1) * 50;
  const ty = ((50 - p.y) / 50) * (zoom - 1) * 50;
  return { transform: `translate(${tx}%, ${ty}%) scale(${zoom})` };
}

// A frame with the picture's own proportions, so nothing is cut off.
export function frameStyle(p) {
  return { aspectRatio: String(p.ratio || 4 / 3) };
}
