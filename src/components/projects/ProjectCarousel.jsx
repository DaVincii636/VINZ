import { useEffect, useState } from 'react';
import { pictureStyle } from '../../lib/images.js';
import './ProjectCarousel.css';

// Adapted from the BrewedOps Motion Library "Peek carousel" snippet
// (https://brewedops.cloud/motionlibrary/?id=media-carousel).
// Moves to the next picture every 3.5 seconds. Clicking a picture opens the project.
const DELAY_MS = 3500;

export default function ProjectCarousel({ images, hue = 212, onOpen }) {
  const count = images.length;
  const [n, setN] = useState(0);

  useEffect(() => {
    if (n >= count) setN(0);
  }, [count, n]);

  useEffect(() => {
    if (count < 2) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = window.setInterval(() => setN((v) => (v + 1) % count), DELAY_MS);
    return () => window.clearInterval(id);
  }, [count]);

  const open = () => onOpen && onOpen();
  const onKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open();
    }
  };

  if (count === 0) {
    return (
      <div className="pc--empty pc--clickable" role="button" tabIndex={0} onClick={open} onKeyDown={onKey} aria-label="Open project">
        <div
          className="pc__fallback"
          style={{ background: `linear-gradient(160deg, hsl(${hue} 80% 86%), hsl(${hue} 70% 62%))` }}
        />
      </div>
    );
  }

  return (
    <div className="pc__wrap">
      <div className="pc pc--clickable" role="button" tabIndex={0} onClick={open} onKeyDown={onKey} aria-label="Open project">
        <div className="pc__track" style={{ '--n': n }}>
          {images.map((img, j) => (
            <div key={j} className={`pc__slide${j === n ? ' on' : ''}`}>
              <img src={img.src} alt="" draggable={false} loading="lazy" style={pictureStyle(img)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
