import { useRef, useState } from 'react';
import { useEdit } from '../edit/EditContext.jsx';
import { useToast } from '../toast/Toast.jsx';
import { compressImage, pictureStyle } from '../../lib/images.js';
import PictureEditor from '../projects/PictureEditor.jsx';
import './ProfilePhoto.css';

// The photo shown until you upload your own
const DEFAULT_PHOTO = { src: '/profile.jpg', x: 50, y: 50, zoom: 1, ratio: 1 };

// Your photo. In edit mode, click it to crop, or use "Change photo" to upload a new one.
export default function ProfilePhoto({ photo }) {
  const { editing, updateField } = useEdit();
  const toast = useToast();
  const inputRef = useRef(null);
  const [cropping, setCropping] = useState(false);
  const current = photo ? { ...DEFAULT_PHOTO, ...photo } : DEFAULT_PHOTO;

  const save = (value) => updateField(['profile', 'photo'], value);

  const onFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const pic = await compressImage(file, 800, 0.85);
      save({ ...pic, x: 50, y: 50, zoom: 1 });
      toast.success('Photo changed. Press Save to keep it.');
    } catch {
      toast.error('That file could not be read. Try a JPG or PNG.');
    }
  };

  return (
    <div className={`pp${editing ? ' pp--edit' : ''}`}>
      <div className="pp__frame">
        {editing ? (
          <button type="button" className="pp__btn" onClick={() => setCropping(true)} aria-label="Crop profile photo">
            <img src={current.src} alt="" draggable={false} style={pictureStyle(current)} />
          </button>
        ) : (
          <img src={current.src} alt="" draggable={false} style={pictureStyle(current)} />
        )}
      </div>

      {editing && (
        <button type="button" className="pp__change" onClick={() => inputRef.current?.click()}>
          Change photo
        </button>
      )}

      <input ref={inputRef} type="file" accept="image/*" hidden onChange={onFile} />

      {cropping && (
        <PictureEditor
          pics={[current]}
          index={0}
          onSelect={() => {}}
          onUpdate={(_, patch) => save({ ...current, ...patch })}
          onMove={() => {}}
          onRemove={() => {
            save(null);
            setCropping(false);
          }}
          onAddFiles={() => {}}
          onClose={() => setCropping(false)}
          showStrip={false}
          removeLabel="Use default photo"
        />
      )}
    </div>
  );
}
