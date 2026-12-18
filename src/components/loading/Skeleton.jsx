import './Skeleton.css';

// Grey placeholder shapes in the same layout as the site, shown while the saved content loads.
export default function Skeleton() {
  return (
    <div className="skeleton" aria-busy="true" aria-label="Loading">
      <aside className="skeleton__sidebar">
        <span className="sk sk--logo" />
        <span className="sk sk--line sk--name" />
        <span className="sk sk--line sk--sub" />
        <div className="skeleton__nav">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="sk sk--nav" />
          ))}
        </div>
      </aside>

      <main className="skeleton__main">
        <span className="sk sk--line sk--eyebrow" />
        <span className="sk sk--title" />
        <span className="sk sk--strip" />
        <div className="skeleton__grid">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton__card">
              <span className="sk sk--line sk--heading" />
              <span className="sk sk--img" />
              <span className="sk sk--line" />
              <span className="sk sk--line sk--short" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
