import './MeshBackground.css';

// Adapted from the BrewedOps Motion Library "Mesh gradient" snippet
// (https://brewedops.cloud/motionlibrary/?id=backgrounds-mesh).
// Fixed behind the whole page, so the sidebar and content share one background.
export default function MeshBackground() {
  return (
    <div className="mesh" aria-hidden="true">
      <i className="mesh__blob mesh__blob--1" />
      <i className="mesh__blob mesh__blob--2" />
      <i className="mesh__blob mesh__blob--3" />
      <i className="mesh__blob mesh__blob--4" />
    </div>
  );
}
