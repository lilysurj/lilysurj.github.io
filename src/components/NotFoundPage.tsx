import { useEffect, useState } from 'react';
import { StarIcon } from './SiteNav';

export function NotFoundPage({ onHome }: { onHome: () => void }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#002FA7',
        color: '#FFFCEE',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.3s ease',
        overflow: 'auto',
      }}
    >
      <div
        style={{
          paddingTop: '8rem',
          paddingLeft: '1.5rem',
          paddingRight: '1.5rem',
          maxWidth: '800px',
        }}
      >
        <h1
          style={{
            fontSize: 'clamp(5rem, 16vw, 12rem)',
            fontWeight: 900,
            letterSpacing: '-0.03em',
            lineHeight: 1,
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

        <button
          onClick={onHome}
          style={{
            color: 'inherit',
            textDecoration: 'underline',
            textDecorationColor: 'rgba(255,252,238,0.4)',
            background: 'none',
            border: 'none',
            padding: 0,
            font: 'inherit',
            fontSize: '1.1rem',
            opacity: 0.85,
            cursor: 'pointer',
          }}
        >
          back to home
        </button>
      </div>
    </div>
  );
}
