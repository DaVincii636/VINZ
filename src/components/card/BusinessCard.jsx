import { useState } from 'react';
import { useEdit, EditableText } from '../edit/EditContext.jsx';
import { useToast } from '../toast/Toast.jsx';
import './BusinessCard.css';

// Colors from the inspo card
const GOLD_LIGHT = '#F9E7A6';
const GOLD = '#E3B955';
const GOLD_DARK = '#B8862B';
const NAVY = '#0E2470';
const NAVY_BACK = '#0F2C6E';

// Gold chevrons on the information side
function Chevrons() {
  return (
    <svg className="bcard__chev" viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="bcGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={GOLD_LIGHT} />
          <stop offset="1" stopColor={GOLD_DARK} />
        </linearGradient>
      </defs>
      <polygon points="170,0 215,0 295,120 215,240 170,240 250,120" fill="url(#bcGold)" />
      <polygon points="240,0 285,0 365,120 285,240 240,240 320,120" fill="url(#bcGold)" opacity="0.8" />
    </svg>
  );
}

function PhoneIco() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
    </svg>
  );
}

function MailIco() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m2 6 10 7 10-7" />
    </svg>
  );
}

function GlobeIco() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
    </svg>
  );
}

function PinIco() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

// One contact line with its icon box. Hidden in the card when empty (shown while editing).
function Row({ show, icon, children }) {
  if (!show) return null;
  return (
    <div className="bcard__row">
      <span className="bcard__ico">{icon}</span>
      {children}
    </div>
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

// Draws the information side to an image and downloads it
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

    // Gold background, navy panel with a point on the right
    const top = H * 0.36;
    const bottom = H * 0.91;
    const gold = ctx.createLinearGradient(0, 0, 0, H);
    gold.addColorStop(0, '#F5DC93');
    gold.addColorStop(0.36, '#E3C06A');
    gold.addColorStop(1, '#B8902E');
    ctx.fillStyle = gold;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#0C1D52';
    ctx.beginPath();
    ctx.moveTo(0, top);
    ctx.lineTo(W * 0.66, top);
    ctx.lineTo(W * 0.74, (top + bottom) / 2);
    ctx.lineTo(W * 0.66, bottom);
    ctx.lineTo(0, bottom);
    ctx.closePath();
    ctx.fill();

    // Gold chevrons on the right
    const sx = (W * 0.48) / 400;
    const sy = (H * 0.64) / 240;
    const ox = W * 0.52;
    const oy = H * 0.36;
    const chevron = (pts, alpha) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#E8CB7A';
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(ox + x * sx, oy + y * sy) : ctx.lineTo(ox + x * sx, oy + y * sy)));
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    };
    chevron([[170, 0], [215, 0], [295, 120], [215, 240], [170, 240], [250, 120]], 1);
    chevron([[240, 0], [285, 0], [365, 120], [285, 240], [240, 240], [320, 120]], 0.8);

    // Name, title, and the short underline
    ctx.fillStyle = '#0C1D52';
    ctx.font = `700 64px ${family}`;
    ctx.fillText((profile.name || '').toUpperCase(), 90, H * 0.22);
    ctx.font = `500 34px ${family}`;
    ctx.fillText(profile.title || '', 90, H * 0.28);
    ctx.fillStyle = '#0C1D52';
    ctx.fillRect(90, H * 0.31, W * 0.2, 3);
    ctx.fillRect(90, H * 0.31, 14, 6);

    // Contact rows with icon boxes
    const rows = [];
    if (profile.address) rows.push(...profile.address.split('\n').filter(Boolean));
    if (profile.phone) rows.push(profile.phone);
    if (profile.email) rows.push(profile.email);
    if (profile.website) rows.push(profile.website);
    ctx.font = `400 30px ${family}`;
    rows.forEach((text, i) => {
      const y = top + 110 + i * 70;
      ctx.strokeStyle = '#F5DC93';
      ctx.lineWidth = 2;
      ctx.strokeRect(90, y - 28, 34, 34);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(text, 146, y);
    });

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
  const { editing } = useEdit();
  const toast = useToast();
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="bcard-wrap">
      <div className="bcard-scene">
        <div className={`bcard${flipped ? ' is-flipped' : ''}`}>
          {/* Front: the information. This side is editable. */}
          <div className="bcard__face bcard__front">
            <div className="bcard__navy" aria-hidden="true" />
            <Chevrons />

            <div className="bcard__band">
              <EditableText as="h3" className="bcard__name" path={['profile', 'name']} value={profile.name} />
              <EditableText as="p" className="bcard__role" path={['profile', 'title']} value={profile.title} />
              <div className="bcard__rule" aria-hidden="true">
                <i />
              </div>
            </div>

            <div className="bcard__info">
              <Row show={editing || profile.phone} icon={<PhoneIco />}>
                <EditableText as="span" path={['profile', 'phone']} value={profile.phone || ''} />
              </Row>
              <Row show={editing || profile.email} icon={<MailIco />}>
                <EditableText as="span" path={['profile', 'email']} value={profile.email || ''} />
              </Row>
              <Row show={editing || profile.website} icon={<GlobeIco />}>
                <EditableText as="span" path={['profile', 'website']} value={profile.website || ''} />
              </Row>
              <Row show={editing || profile.address} icon={<PinIco />}>
                <EditableText as="span" className="bcard__address" multiline path={['profile', 'address']} value={profile.address || ''} />
              </Row>
            </div>

          </div>

          {/* Back: the logo only, in gold on navy. Not editable. */}
          <div className="bcard__face bcard__back" aria-hidden={!flipped}>
            <div className="bcard__back-mark" role="img" aria-label="Logo" />
          </div>
        </div>
      </div>

      <div className="bcard-actions">
        <button type="button" className="bcard-btn" onClick={() => setFlipped((f) => !f)} aria-pressed={flipped} aria-label={flipped ? 'Show details' : 'Show logo'}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8" />
            <path d="M21 3v5h-5" />
            <path d="M21 12a9 9 0 0 1-15.5 6.2L3 16" />
            <path d="M3 21v-5h5" />
          </svg>
          <span className="bcard-btn__label">{flipped ? 'Show details' : 'Show logo'}</span>
        </button>
        <button type="button" className="bcard-btn bcard-btn--solid" onClick={() => downloadCard(profile, toast)} aria-label="Download card">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v12" />
            <path d="m7 10 5 5 5-5" />
            <path d="M5 21h14" />
          </svg>
          <span className="bcard-btn__label">Download card</span>
        </button>
        {children}
      </div>
    </div>
  );
}
