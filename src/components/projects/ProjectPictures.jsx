import { useEdit } from '../edit/EditContext.jsx';
import { normalizeImages, MAX_PICTURES } from '../../lib/images.js';
import PictureSlots from './PictureSlots.jsx';
import './ProjectPictures.css';

// Edit mode only. The pictures themselves show in the project's popup.
export default function ProjectPictures({ index, images }) {
  const { editing, updateField } = useEdit();
  if (!editing) return null;

  const pics = normalizeImages(images);
  return (
    <div className="pics">
      <p className="pics__label">Pictures {pics.length} of {MAX_PICTURES}. Drag to reorder, click to crop.</p>
      <PictureSlots pics={pics} onChange={(next) => updateField(['projects', index, 'images'], next)} />
    </div>
  );
}
