import { useState } from 'react';
import { EditableText } from '../edit/EditContext.jsx';
import { useToast } from '../toast/Toast.jsx';
import './BusinessCard.css';

// Gold chevrons from the inspo card
function Chevrons() {
  return (
    <svg className="bcard__chev" viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="bcGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F6DD8A" />
          <stop offset="1" stopColor="#B8862B" />
        </linearGradient>
      </defs>
      <polygon points="170,0 215,0 295,120 215,240 170,240 250,120" fill="url(#bcGold)" />
      <polygon points="240,0 285,0 365,120 285,240 240,240 320,120" fill="url(#bcGold)" opacity="0.8" />
    </svg>
  );
}

// Fixed card colors, so the card looks the same in light and dark mode
const PAPER = '#0F2C6E';
const BLUE = '#F4D27A';
const INK = '#FFFFFF';
const GOLD = '#D4A62A';

function FlipIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-15.5 6.2L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 21h14" />
    </svg>
  );
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// Splits a line of text into lines that fit within maxWidth
function wrapLine(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);
  return lines;
}

// Draws the front of the card to an image and downloads it
async function downloadCard(profile, toast) {
  try {
    const family = getComputedStyle(document.body).fontFamily;
    await document.fonts.load(`700 60px ${family}`).catch(() => {});

    const W = 1200;
    const H = 686;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, H);

    const logo = await loadImage('/logo-white-v3.png');
    ctx.drawImage(logo, 80, 70, 120, 120);

    ctx.fillStyle = BLUE;
    ctx.font = `500 30px ${family}`;
    ctx.textAlign = 'right';
    ctx.fillText(profile.slogan || '', W - 80, 118);
    ctx.textAlign = 'left';

    ctx.font = `700 72px ${family}`;
    ctx.fillText(profile.name || '', 80, 340);
    ctx.fillStyle = GOLD;
    ctx.fillRect(80, 362, 120, 5);

    ctx.fillStyle = INK;
    ctx.font = `500 36px ${family}`;
    ctx.fillText(profile.title || '', 80, 420);

    ctx.font = `400 30px ${family}`;
    [profile.phone, profile.email, profile.website]
      .filter(Boolean)
      .forEach((text, i) => ctx.fillText(text, 80, 540 + i * 46));

    const addressLines = (profile.address || '')
      .split('\n')
      .flatMap((line) => wrapLine(ctx, line, 380));
    ctx.textAlign = 'right';
    addressLines.forEach((text, i) => ctx.fillText(text, W - 80, 540 + i * 46));
    ctx.textAlign = 'left';

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('no image'))), 'image/png');
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vincent-canillas-card.png';
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Card downloaded');
  } catch {
    toast.error('The card could not be downloaded. Try again.');
  }
}

export default function BusinessCard({ profile, children }) {
  const toast = useToast();
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="bcard-wrap">
      <div className="bcard-scene">
        <div className={`bcard${flipped ? ' is-flipped' : ''}`}>
          {/* Front: the information. This side is editable. */}
          <div className="bcard__face bcard__front">
            <Chevrons />
            <div className="bcard__top">
              <img className="bcard__logo" src="/logo-white-v3.png" alt="" />
              <EditableText as="p" className="bcard__slogan" path={['profile', 'slogan']} value={profile.slogan || ''} />
            </div>
            <div className="bcard__mid">
              <EditableText as="h3" className="bcard__name" path={['profile', 'name']} value={profile.name} />
              <EditableText as="p" className="bcard__role" path={['profile', 'title']} value={profile.title} />
            </div>
            <div className="bcard__bottom">
              <div className="bcard__contacts">
                <EditableText as="p" path={['profile', 'phone']} value={profile.phone || ''} />
                <EditableText as="p" path={['profile', 'email']} value={profile.email || ''} />
                <EditableText as="p" path={['profile', 'website']} value={profile.website || ''} />
              </div>
              <EditableText as="p" multiline className="bcard__address" path={['profile', 'address']} value={profile.address || ''} />
            </div>
          </div>

          {/* Back: the logo only. Not editable. */}
          <div className="bcard__face bcard__back" aria-hidden={!flipped}>
            <Chevrons />
            <img className="bcard__back-logo" src="/logo-black-v3.png" alt="Logo" />
          </div>
        </div>
      </div>

      <div className="bcard-actions">
        <button type="button" className="bcard-btn" onClick={() => setFlipped((f) => !f)} aria-pressed={flipped} aria-label={flipped ? 'Show details' : 'Show logo'}>
          <FlipIcon />
          <span className="bcard-btn__label">{flipped ? 'Show details' : 'Show logo'}</span>
        </button>
        <button type="button" className="bcard-btn bcard-btn--solid" onClick={() => downloadCard(profile, toast)} aria-label="Download card">
          <DownloadIcon />
          <span className="bcard-btn__label">Download card</span>
        </button>
        {children}
      </div>
    </div>
  );
}
