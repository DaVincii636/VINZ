import { useEffect, useState } from 'react';
import { pictureStyle } from '../../lib/images.js';
import './ProjectCarousel.css';

// Adapted from the BrewedOps Motion Library "Peek carousel" snippet
// (https://brewedops.cloud/motionlibrary/?id=media-carousel).
// Starts with the first picture and moves on by itself. Pauses while the mouse is over it.
const DELAY_MS = 4000;

export default function ProjectCarousel({ images, hue = 212 }) {
  const count = images.length;
  const [n, setN] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (n >= count) setN(0);
  }, [count, n]);

  useEffect(() => {
    if (count < 2 || paused) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = window.setInterval(() => setN((v) => (v + 1) % count), DELAY_MS);
    return () => window.clearInterval(id);
  }, [count, paused]);

  if (count === 0) {
    return (
      <div className="pc--empty">
        <div
          className="pc__fallback"
          style={{ background: `linear-gradient(160deg, hsl(${hue} 80% 86%), hsl(${hue} 70% 62%))` }}
        />
      </div>
    );
  }

  return (
    <div className="pc__wrap">
      <div
        className="pc"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        role="region"
        aria-roledescription="carousel"
        aria-label="Project pictures"
      >
        <div className="pc__track" style={{ '--n': n }}>
          {images.map((img, j) => (
            <div
              key={j}
              className={`pc__slide${j === n ? ' on' : ''}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${j + 1} of ${count}`}
            >
              <img src={img.src} alt="" draggable={false} loading="lazy" style={pictureStyle(img)} />
            </div>
          ))}
        </div>
      </div>

      {count > 1 && (
        <div className="pc__dots">
          {images.map((_, j) => (
            <button
              key={j}
              type="button"
              className={j === n ? 'on' : ''}
              onClick={() => setN(j)}
              aria-label={`Show picture ${j + 1}`}
              aria-pressed={j === n}
            >
              <i />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
