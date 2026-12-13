import { useEffect, useState } from 'react';
import { StarIcon } from './SiteNav';

export function NotFoundPage({ onHome }: { onHome: () => void }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className={visible ? 'page page-visible' : 'page'}>
      <div className="page-content" style={{ paddingTop: '8rem' }}>
        <h1
          className="page-title"
          style={{
            fontSize: 'clamp(5rem, 16vw, 12rem)',
            margin: '0 0 2.5rem',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          404
          <StarIcon
            style={{
              width: '0.525em',
              height: '0.525em',
              marginLeft: '0.12em',
              animation: 'starSpin 12s linear infinite',
            }}
          />
        </h1>

        <button onClick={onHome} className="text-link body-text">
          back to home
        </button>
      </div>
    </div>
  );
}
