import { useRef, useState } from 'react';
import { useEdit } from '../edit/EditContext.jsx';
import { useToast } from '../toast/Toast.jsx';
import { compressImage, pictureStyle } from '../../lib/images.js';
import PictureEditor from './PictureEditor.jsx';
import './ProjectCover.css';

// One cover image per project. It floats gently on its own.
// Edit mode: click the empty slot to add a picture. Click a filled one to crop it.
export default function ProjectCover({ index, cover, hue }) {
  const { editing, updateField } = useEdit();
  const toast = useToast();
  const inputRef = useRef(null);
  const [open, setOpen] = useState(false);

  const save = (value) => updateField(['projects', index, 'cover'], value);

  const onFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const src = await compressImage(file, 1000, 0.8);
      save({ src, x: 50, y: 50, zoom: 1 });
      toast.success('Cover added. Press Save to keep it.');
    } catch {
      toast.error('That file could not be read. Try a JPG or PNG.');
    }
  };

  const fallback = (
    <div
      className="cover__fallback"
      style={{ background: `linear-gradient(160deg, hsl(${hue} 80% 86%), hsl(${hue} 70% 62%))` }}
    />
  );

  if (!editing) {
    return (
      <div className="cover">
        <div className="cover__float">
          {cover ? <img src={cover.src} alt="" style={pictureStyle(cover)} /> : fallback}
        </div>
      </div>
    );
  }

  return (
    <div className="cover">
      <button
        type="button"
        className="cover__float cover__slot"
        onClick={() => (cover ? setOpen(true) : inputRef.current?.click())}
        aria-label={cover ? 'Crop cover image' : 'Add cover image'}
      >
        {cover ? <img src={cover.src} alt="" draggable={false} style={pictureStyle(cover)} /> : <span>+ Cover image</span>}
      </button>
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={onFile} />

      {open && cover && (
        <PictureEditor
          pics={[cover]}
          index={0}
          onSelect={() => {}}
          onUpdate={(_, patch) => save({ ...cover, ...patch })}
          onMove={() => {}}
          onRemove={() => {
            save(null);
            setOpen(false);
          }}
          onAddFiles={() => {}}
          onClose={() => setOpen(false)}
          showStrip={false}
          removeLabel="Remove cover"
        />
      )}
    </div>
  );
}
