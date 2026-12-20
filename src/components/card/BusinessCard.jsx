import { useState } from 'react';
import { useEdit, EditableText } from '../edit/EditContext.jsx';
import { useToast } from '../toast/Toast.jsx';
import './BusinessCard.css';

// Colors from the reference card
const NAVY = '#0C1D52';
const GOLD_BACK = '#0F2C6E';

// Gold chevrons from the reference card. Coordinates are percentages of the card.
function Chevrons() {
  return (
    <svg className="bcard__chev" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="bcLight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F6E6A8" />
          <stop offset="1" stopColor="#C9A048" />
        </linearGradient>
        <linearGradient id="bcDark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E8CC7A" />
          <stop offset="1" stopColor="#8E6B1C" />
        </linearGradient>
      </defs>
      <polygon points="57.8,29 65.7,29 77.5,65 65.7,100 57.8,100 69.5,65" fill="url(#bcLight)" />
      <polygon points="71.5,29 79.4,29 91.2,65 79.4,100 71.5,100 83.2,65" fill="url(#bcDark)" />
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

// One contact line with its icon box. Hidden when empty (shown while editing).
function Row({ show, icon, children }) {
  if (!show) return null;
  return (
    <div className="bcard__row">
      <span className="bcard__ico">{icon}</span>
      {children}
    </div>
  );
}

// Draws the information side to an image and downloads it
async function downloadCard(profile, toast) {
  try {
    const family = getComputedStyle(document.body).fontFamily;
    await document.fonts.load(`700 60px ${family}`).catch(() => {});

    const W = 1248;
    const H = 832;
    const top = H * 0.37;
    const bottom = H * 0.93;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Gold background
    const gold = ctx.createLinearGradient(0, 0, 0, H);
    gold.addColorStop(0, '#F7E3A0');
    gold.addColorStop(0.37, '#E9C86E');
    gold.addColorStop(1, '#C9A048');
    ctx.fillStyle = gold;
    ctx.fillRect(0, 0, W, H);

    // Navy panel with a point on the right
    const navy = ctx.createLinearGradient(0, 0, W * 0.7, 0);
    navy.addColorStop(0, '#2F4E8E');
    navy.addColorStop(0.6, NAVY);
    navy.addColorStop(1, '#070F33');
    ctx.fillStyle = navy;
    ctx.beginPath();
    ctx.moveTo(0, top);
    ctx.lineTo(W * 0.6, top);
    ctx.lineTo(W * 0.7, H * 0.65);
    ctx.lineTo(W * 0.6, bottom);
    ctx.lineTo(0, bottom);
    ctx.closePath();
    ctx.fill();

    // Chevrons, percentages of the card
    const chevron = (pts, fill) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x * W / 100, y * H / 100) : ctx.lineTo(x * W / 100, y * H / 100)));
      ctx.closePath();
      ctx.fill();
    };
    chevron([[57.8, 29], [65.7, 29], [77.5, 65], [65.7, 100], [57.8, 100], [69.5, 65]], '#E4C77A');
    chevron([[71.5, 29], [79.4, 29], [91.2, 65], [79.4, 100], [71.5, 100], [83.2, 65]], '#B88E34');

    // Name, title, underline
    ctx.fillStyle = NAVY;
    ctx.font = `700 36px ${family}`;
    ctx.fillText((profile.name || '').toUpperCase(), W * 0.086, H * 0.17);
    ctx.font = `500 24px ${family}`;
    ctx.fillText(profile.title || '', W * 0.086, H * 0.215);
    ctx.fillRect(W * 0.086, H * 0.27, W * 0.19, 2);
    ctx.fillRect(W * 0.086, H * 0.27 - 2, W * 0.054, 5);

    // Contact rows: address, phone, email, website
    const rows = [];
    if (profile.address) rows.push(...profile.address.split('\n').filter(Boolean));
    if (profile.phone) rows.push(profile.phone);
    if (profile.email) rows.push(profile.email);
    if (profile.website) rows.push(profile.website);
    ctx.font = `400 26px ${family}`;
    rows.slice(0, 5).forEach((text, i) => {
      const y = H * (0.525 + i * 0.085);
      ctx.strokeStyle = '#F5DC93';
      ctx.lineWidth = 2;
      ctx.strokeRect(W * 0.092, y - 25, 50, 50);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(text, W * 0.15, y + 9);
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
          {/* Information side: editable */}
          <div className="bcard__face bcard__front">
            <div className="bcard__band">
              <EditableText as="h3" className="bcard__name" path={['profile', 'name']} value={profile.name} />
              <EditableText as="p" className="bcard__role" path={['profile', 'title']} value={profile.title} />
              <div className="bcard__rule" aria-hidden="true">
                <i />
              </div>
            </div>

            <div className="bcard__panel">
              <div className="bcard__info">
                <Row show={editing || profile.address} icon={<PinIco />}>
                  <EditableText as="span" className="bcard__text" multiline path={['profile', 'address']} value={profile.address || ''} />
                </Row>
                <Row show={editing || profile.phone} icon={<PhoneIco />}>
                  <EditableText as="span" className="bcard__text" path={['profile', 'phone']} value={profile.phone || ''} />
                </Row>
                <Row show={editing || profile.email} icon={<MailIco />}>
                  <EditableText as="span" className="bcard__text" path={['profile', 'email']} value={profile.email || ''} />
                </Row>
                <Row show={editing || profile.website} icon={<GlobeIco />}>
                  <EditableText as="span" className="bcard__text" path={['profile', 'website']} value={profile.website || ''} />
                </Row>
              </div>
            </div>

            <div className="bcard__strip" aria-hidden="true" />

            <Chevrons />
          </div>

          {/* Logo side: navy with the logo in gold. Not editable. */}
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
