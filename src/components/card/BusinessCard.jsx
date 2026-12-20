import { useRef, useState } from 'react';
import { useEdit, EditableText } from '../edit/EditContext.jsx';
import { useToast } from '../toast/Toast.jsx';
import './BusinessCard.css';

// Colors from the reference card (the background stays fixed)
const NAVY = '#0C1D52';

// Where each part starts, in % of the card (x = from the left, y = from the top)
const DEFAULT_LAYOUT = {
  name: { x: 8.6, y: 11, s: 1 },
  role: { x: 8.6, y: 20, s: 1 },
  rule: { x: 8.6, y: 26.5, s: 1 },
  address: { x: 9.2, y: 49.5, s: 1 },
  phone: { x: 9.2, y: 58, s: 1 },
  email: { x: 9.2, y: 66.5, s: 1 },
  website: { x: 9.2, y: 75, s: 1 },
};

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const round1 = (v) => Math.round(v * 10) / 10;
const round2 = (v) => Math.round(v * 100) / 100;

// Gold chevrons from the reference card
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

function MoveIco() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="9" cy="6" r="1.8" />
      <circle cx="15" cy="6" r="1.8" />
      <circle cx="9" cy="12" r="1.8" />
      <circle cx="15" cy="12" r="1.8" />
      <circle cx="9" cy="18" r="1.8" />
      <circle cx="15" cy="18" r="1.8" />
    </svg>
  );
}

// A movable part of the card. In edit mode (computer), drag the handle to move it,
// and use A− / A+ to change its text size.
function CardItem({ id, layout, editing, onChange, className = '', children }) {
  const pos = layout[id];
  const drag = useRef(null);

  const onHandleDown = (e) => {
    if (e.button !== 0) return;
    const face = e.currentTarget.closest('.bcard__front');
    const rect = face.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { sx: e.clientX, sy: e.clientY, x: pos.x, y: pos.y, w: rect.width, h: rect.height };
  };

  const onHandleMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const x = clamp(d.x + ((e.clientX - d.sx) / d.w) * 100, 0, 95);
    const y = clamp(d.y + ((e.clientY - d.sy) / d.h) * 100, 0, 95);
    onChange(id, { x: round1(x), y: round1(y) });
  };

  const onHandleUp = () => {
    drag.current = null;
  };

  return (
    <div className={`bcard__item ${className}${editing ? ' is-editing' : ''}`} style={{ left: `${pos.x}%`, top: `${pos.y}%`, '--s': pos.s }}>
      {editing && (
        <div className="bcard__tools" role="toolbar" aria-label="Move and resize">
          <button
            type="button"
            className="bcard__tool bcard__tool--move"
            onPointerDown={onHandleDown}
            onPointerMove={onHandleMove}
            onPointerUp={onHandleUp}
            onPointerCancel={onHandleUp}
            aria-label="Drag to move"
            title="Drag to move"
          >
            <MoveIco />
          </button>
          <button type="button" className="bcard__tool" onClick={() => onChange(id, { s: clamp(round2(pos.s - 0.1), 0.5, 2.5) })} aria-label="Smaller text" title="Smaller text">
            A−
          </button>
          <button type="button" className="bcard__tool" onClick={() => onChange(id, { s: clamp(round2(pos.s + 0.1), 0.5, 2.5) })} aria-label="Bigger text" title="Bigger text">
            A+
          </button>
        </div>
      )}
      {children}
    </div>
  );
}

// Draws the information side to an image and downloads it, using the same positions
async function downloadCard(layout, profile, toast) {
  try {
    const family = getComputedStyle(document.body).fontFamily;
    await document.fonts.load(`700 60px ${family}`).catch(() => {});

    const W = 1248;
    const H = 832;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const px = (pct, s = 1) => (pct * W) / 100 * s;

    // Background (fixed, as on the card)
    const gold = ctx.createLinearGradient(0, 0, 0, H);
    gold.addColorStop(0, '#F7E3A0');
    gold.addColorStop(0.37, '#E9C86E');
    gold.addColorStop(1, '#C9A048');
    ctx.fillStyle = gold;
    ctx.fillRect(0, 0, W, H);

    const top = H * 0.37;
    const bottom = H * 0.93;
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

    const bottomStrip = ctx.createLinearGradient(0, bottom, 0, H);
    bottomStrip.addColorStop(0, '#C9A048');
    bottomStrip.addColorStop(1, '#A9822F');
    ctx.fillStyle = bottomStrip;
    ctx.fillRect(0, bottom, W, H - bottom);

    const chevron = (pts, fill) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo((x * W) / 100, (y * H) / 100) : ctx.lineTo((x * W) / 100, (y * H) / 100)));
      ctx.closePath();
      ctx.fill();
    };
    chevron([[57.8, 29], [65.7, 29], [77.5, 65], [65.7, 100], [57.8, 100], [69.5, 65]], '#E4C77A');
    chevron([[71.5, 29], [79.4, 29], [91.2, 65], [79.4, 100], [71.5, 100], [83.2, 65]], '#B88E34');

    // Name, title, underline (movable parts)
    const at = (id) => layout[id];
    ctx.textBaseline = 'top';
    ctx.fillStyle = NAVY;
    const nameSize = px(3.2, at('name').s);
    ctx.font = `700 ${nameSize}px ${family}`;
    ctx.fillText((profile.name || '').toUpperCase(), (at('name').x * W) / 100, (at('name').y * H) / 100);

    const roleSize = px(1.9, at('role').s);
    ctx.font = `500 ${roleSize}px ${family}`;
    ctx.fillText(profile.title || '', (at('role').x * W) / 100, (at('role').y * H) / 100);

    const rx = (at('rule').x * W) / 100;
    const ry = (at('rule').y * H) / 100;
    const rs = at('rule').s;
    ctx.fillRect(rx, ry, (19 * W) / 100 * rs, 2 * rs);
    ctx.fillRect(rx, ry - rs, (5.3 * W) / 100 * rs, 5 * rs);

    // Contact rows (movable parts)
    const rowsDef = [
      ['address', profile.address],
      ['phone', profile.phone],
      ['email', profile.email],
      ['website', profile.website],
    ];
    rowsDef.forEach(([id, value]) => {
      if (!value) return;
      const p = at(id);
      const size = px(2.5, p.s);
      const box = size * 1.9;
      const x = (p.x * W) / 100;
      const y = (p.y * H) / 100;
      ctx.strokeStyle = '#F5DC93';
      ctx.lineWidth = Math.max(1.5, size / 16);
      ctx.strokeRect(x, y, box, box);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `400 ${size}px ${family}`;
      String(value).split('\n').filter(Boolean).forEach((line, i) => {
        ctx.fillText(line, x + box + size * 0.8, y + i * size * 1.3 + box / 2 - size / 2);
      });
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
  const { editing, updateField } = useEdit();
  const toast = useToast();
  const [flipped, setFlipped] = useState(false);

  // Saved positions, with any missing part filled in from the defaults
  const saved = profile.cardLayout || {};
  const layout = Object.fromEntries(
    Object.keys(DEFAULT_LAYOUT).map((k) => [k, { ...DEFAULT_LAYOUT[k], ...(saved[k] || {}) }])
  );

  const change = (id, patch) => updateField(['profile', 'cardLayout', id], { ...layout[id], ...patch });

  return (
    <div className="bcard-wrap">
      <div className="bcard-scene">
        <div className={`bcard${flipped ? ' is-flipped' : ''}`}>
          {/* Information side: text is editable and movable, the background is fixed */}
          <div className="bcard__face bcard__front">
            <div className="bcard__navy" aria-hidden="true" />
            <div className="bcard__strip" aria-hidden="true" />
            <Chevrons />

            <CardItem id="name" layout={layout} editing={editing} onChange={change} className="bcard__item--name">
              <EditableText as="h3" className="bcard__name" path={['profile', 'name']} value={profile.name} />
            </CardItem>

            <CardItem id="role" layout={layout} editing={editing} onChange={change} className="bcard__item--role">
              <EditableText as="p" className="bcard__role" path={['profile', 'title']} value={profile.title} />
            </CardItem>

            <CardItem id="rule" layout={layout} editing={editing} onChange={change} className="bcard__item--rule">
              <div className="bcard__rule" aria-hidden="true">
                <i />
              </div>
            </CardItem>

            {(editing || profile.address) && (
              <CardItem id="address" layout={layout} editing={editing} onChange={change} className="bcard__item--row">
                <span className="bcard__ico"><PinIco /></span>
                <EditableText as="span" className="bcard__text" multiline path={['profile', 'address']} value={profile.address || ''} />
              </CardItem>
            )}
            {(editing || profile.phone) && (
              <CardItem id="phone" layout={layout} editing={editing} onChange={change} className="bcard__item--row">
                <span className="bcard__ico"><PhoneIco /></span>
                <EditableText as="span" className="bcard__text" path={['profile', 'phone']} value={profile.phone || ''} />
              </CardItem>
            )}
            {(editing || profile.email) && (
              <CardItem id="email" layout={layout} editing={editing} onChange={change} className="bcard__item--row">
                <span className="bcard__ico"><MailIco /></span>
                <EditableText as="span" className="bcard__text" path={['profile', 'email']} value={profile.email || ''} />
              </CardItem>
            )}
            {(editing || profile.website) && (
              <CardItem id="website" layout={layout} editing={editing} onChange={change} className="bcard__item--row">
                <span className="bcard__ico"><GlobeIco /></span>
                <EditableText as="span" className="bcard__text" path={['profile', 'website']} value={profile.website || ''} />
              </CardItem>
            )}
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
        <button type="button" className="bcard-btn bcard-btn--solid" onClick={() => downloadCard(layout, profile, toast)} aria-label="Download card">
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
