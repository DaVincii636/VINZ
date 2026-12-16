import { useEffect, useState } from 'react';
import './VisitBadge.css';

const COUNT_KEY = 'vincent-portfolio-visits';
const SESSION_KEY = 'vincent-portfolio-counted';

// Counts one visit per browser tab session. This count lives in each browser,
// so it is not a total for all visitors.
export default function VisitBadge() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let total = 0;
    try {
      total = Number(localStorage.getItem(COUNT_KEY)) || 0;
      if (!sessionStorage.getItem(SESSION_KEY)) {
        total += 1;
        localStorage.setItem(COUNT_KEY, String(total));
        sessionStorage.setItem(SESSION_KEY, '1');
      }
    } catch {
      /* storage unavailable: show 0 */
    }
    setCount(total);
  }, []);

  return (
    <div className="visit-badge" title="Visits counted in this browser">
      <span className="visit-badge__dot" aria-hidden="true" />
      {count.toLocaleString()} visits
    </div>
  );
}
