import { useRef, useState } from 'react';
import { useToast } from '../toast/Toast.jsx';
import { compressImage, pictureStyle, MAX_PICTURES } from '../../lib/images.js';
import PictureEditor from './PictureEditor.jsx';
import './ProjectPictures.css';

// Five picture slots. Click an empty slot to add pictures, drag to reorder, click a picture to crop.
// Used in the project editor and in the Add project window.
export default function PictureSlots({ pics, onChange }) {
  const toast = useToast();
  const inputRef = useRef(null);
  const [editIndex, setEditIndex] = useState(null);

  const update = (j, patch) => onChange(pics.map((p, k) => (k === j ? { ...p, ...patch } : p)));

  const moveItem = (from, to) => {
    if (from < 0 || from >= pics.length || from === to) return;
    const target = Math.min(to, pics.length - 1);
    const next = [...pics];
    const [item] = next.splice(from, 1);
    next.splice(target, 0, item);
    onChange(next);
    if (editIndex === from) setEditIndex(target);
  };

  const removeItem = (j) => {
    onChange(pics.filter((_, k) => k !== j));
    setEditIndex(null);
  };

  const addFiles = async (files) => {
    if (files.length === 0) return;
    const room = MAX_PICTURES - pics.length;
    if (room <= 0) {
      toast.warning(`Each project holds ${MAX_PICTURES} pictures. Remove one first.`);
      return;
    }
    const chosen = files.slice(0, room);
    if (files.length > room) {
      toast.warning(`Only ${room} more fit, so the first ${room} were added.`);
    }
    try {
      const added = await Promise.all(
        chosen.map(async (file) => ({ ...(await compressImage(file)), x: 50, y: 50, zoom: 1 }))
      );
      onChange([...pics, ...added]);
      toast.success(added.length === 1 ? 'Picture added.' : `${added.length} pictures added.`);
    } catch {
      toast.error('One of the files could not be read. Try a JPG or PNG.');
    }
  };

  const onFileInput = (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    addFiles(files);
  };

  const onDragStart = (event, j) => {
    event.dataTransfer.setData('text/plain', String(j));
    event.dataTransfer.effectAllowed = 'move';
  };

  const onDrop = (event, to) => {
    event.preventDefault();
    const raw = event.dataTransfer.getData('text/plain');
    if (raw !== '') moveItem(Number(raw), to);
  };

  const slots = Array.from({ length: MAX_PICTURES }, (_, i) => pics[i] || null);

  return (
    <>
      <div className="pics__slots">
        {slots.map((slot, j) =>
          slot ? (
            <button
              key={j}
              type="button"
              draggable
              className="pics__slot"
              onDragStart={(e) => onDragStart(e, j)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => onDrop(e, j)}
              onClick={() => setEditIndex(j)}
              aria-label={`Picture ${j + 1}. Click to crop.`}
            >
              <img src={slot.src} alt="" draggable={false} style={pictureStyle(slot)} />
            </button>
          ) : (
            <button
              key={j}
              type="button"
              className="pics__slot pics__slot--empty"
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => onDrop(e, j)}
              aria-label="Add pictures"
            >
              +
            </button>
          )
        )}
      </div>

      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={onFileInput} />

      {editIndex !== null && pics[editIndex] && (
        <PictureEditor
          pics={pics}
          index={editIndex}
          onSelect={setEditIndex}
          onUpdate={update}
          onMove={moveItem}
          onRemove={removeItem}
          onAddFiles={addFiles}
          onClose={() => setEditIndex(null)}
        />
      )}
    </>
  );
}
