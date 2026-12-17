import { LOGO_PATH } from './logoPath.js';
import './Splash.css';

// Opening screen: the logo draws its outline on royal blue, fills in, then zooms to full screen.
// `leaving` starts the zoom. `onGone` is called when the screen has finished fading out.
export default function Splash({ leaving, onGone }) {
  const handleEnd = (e) => {
    if (e.target === e.currentTarget && e.animationName === 'splash-out') onGone();
  };

  return (
    <div className={`splash${leaving ? ' splash--leave' : ''}`} onAnimationEnd={handleEnd} aria-hidden="true">
      <svg className="splash__logo" viewBox="0 0 512 512" focusable="false">
        <path className="splash__mark" d={LOGO_PATH} pathLength="1" fillRule="evenodd" />
      </svg>
    </div>
  );
}
