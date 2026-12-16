import { pictureStyle, normalizeImages } from '../../lib/images.js';
import './PhotoMarquee.css';

// Adapted from the BrewedOps Motion Library "Photo marquee" snippet
// (https://brewedops.cloud/motionlibrary/?id=media-marquee-rows).
// Each tile is as wide as its picture's proportions, so pictures are not cut.
const FALLBACK_HUES = [212, 220, 205, 228, 200, 216, 224, 209];
const TILE_HEIGHT = 84;

function buildRow(items) {
  if (items.length === 0) return [];
  let list = items;
  while (list.length < 10) list = [...list, ...items];
  return [...list, ...list];
}

export default function PhotoMarquee({ images }) {
  const pics = normalizeImages(images);
  const tiles = pics.length
    ? pics.map((p) => ({
        src: p.src,
        style: { ...pictureStyle(p), width: Math.min(300, Math.max(40, Math.round(TILE_HEIGHT * (p.ratio || 4 / 3)))) },
      }))
    : FALLBACK_HUES.map((hue) => ({ hue }));

  const top = tiles.filter((_, i) => i % 2 === 0);
  const bottom = tiles.length > 1 ? tiles.filter((_, i) => i % 2 === 1) : tiles;

  const rows = [
    { items: buildRow(top), reverse: false },
    { items: buildRow(bottom), reverse: true },
  ];

  return (
    <div className="photo-marquee" aria-hidden="true">
      {rows.map((row, r) => (
        <div className="pm-row" key={r}>
          <div className={`pm-track${row.reverse ? ' pm-track--rev' : ''}`}>
            {row.items.map((tile, k) => (
              <div key={k} className="pm-tile" style={tile.style ? { width: tile.style.width } : undefined}>
                {tile.src ? (
                  <img src={tile.src} alt="" loading="lazy" style={tile.style} />
                ) : (
                  <div
                    className="pm-tile__fallback"
                    style={{ background: `linear-gradient(160deg, hsl(${tile.hue} 80% 86%), hsl(${tile.hue} 70% 62%))` }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
