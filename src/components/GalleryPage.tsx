import { useEffect, useMemo, useRef, useState } from 'react';
import { ALL_PHOTOS as PHOTOS, getCaption } from '../galleryMeta';
import { PageShell, type PageProps } from './PageShell';

const GAP = 6;
const MIN_COL_WIDTH = 140;
const MAX_COLS = 4;

const columnCount = () =>
  Math.max(1, Math.min(MAX_COLS, Math.floor((window.innerWidth - GAP) / (MIN_COL_WIDTH + GAP))));

// Masonry that fills left to right: each photo goes into the shortest column so far,
// so the first photos form the top row and the last ones sit at the bottom.
// The last few go in tallest first so the column bottoms come out close to even,
// and the grid stretches the photos in shorter columns to close what's left.
function layoutColumns(count: number): number[][] {
  const cols: number[][] = Array.from({ length: count }, () => []);
  const heights = Array.from({ length: count }, () => 0);
  const order = PHOTOS.map((_, i) => i);
  const tailStart = Math.max(0, order.length - count * 2);
  const tail = order.splice(tailStart).sort((a, b) => PHOTOS[b].aspect - PHOTOS[a].aspect);
  [...order, ...tail].forEach(i => {
    const c = heights.indexOf(Math.min(...heights));
    cols[c].push(i);
    heights[c] += PHOTOS[i].aspect;
  });
  return cols;
}

export function GalleryPage(props: PageProps) {
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number>(0);
  const [cols, setCols] = useState(columnCount);
  // PHOTOS is a module constant, so the layout only changes with the column count
  const columns = useMemo(() => layoutColumns(cols), [cols]);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const stepLightbox = (delta: number) => {
    const idx = (lightboxIdx + delta + PHOTOS.length) % PHOTOS.length;
    setLightboxIdx(idx);
    setLightbox(PHOTOS[idx].src);
  };

  useEffect(() => {
    const onResize = () => setCols(columnCount());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!lightbox) return;
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, lightboxIdx]);

  // Load the photos on either side in the background, so flipping with arrows or swipes is instant.
  // The lightbox shows the same src on every device, so that's what gets loaded
  const lightboxOpen = lightbox !== null;
  useEffect(() => {
    if (!lightboxOpen || PHOTOS.length < 2) return;
    [-1, 1].forEach(d => {
      const img = new Image();
      img.decoding = 'async';
      img.src = PHOTOS[(lightboxIdx + d + PHOTOS.length) % PHOTOS.length].src;
    });
  }, [lightboxOpen, lightboxIdx]);

  // Keyboard users land on the close button when the lightbox opens, and back on their photo when it closes
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (lightboxOpen) closeButtonRef.current?.focus();
    else openerRef.current?.focus({ preventScroll: true });
  }, [lightboxOpen]);

  const openLightbox = (src: string, idx: number, opener: HTMLButtonElement) => {
    openerRef.current = opener;
    setLightbox(src);
    setLightboxIdx(idx);
  };

  const altFor = (i: number) => getCaption(PHOTOS[i].filename) || `Photo ${i + 1} of ${PHOTOS.length}`;

  return (
    <PageShell {...props} hideNav={lightbox !== null}>

      {/* Grid */}
      {PHOTOS.length === 0 ? (
        <div className="page-content meta-text">
          Drop photos into <code style={{ fontFamily: 'monospace' }}>src/assets/gallery/</code> to display them here.
        </div>
      ) : (
        <div
          // Keeps Tab inside the lightbox while it's open
          inert={lightboxOpen}
          style={{
            display: 'flex',
            alignItems: 'stretch',
            gap: `${GAP}px`,
            padding: `${GAP}px`,
            paddingTop: '5rem',
          }}
        >
          {columns.map((col, c) => (
            <div key={c} style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
              {col.map(i => {
                const { src, grid, filename, aspect } = PHOTOS[i];
                const caption = getCaption(filename);
                return (
                  <button
                    type="button"
                    key={src}
                    onClick={e => openLightbox(src, i, e.currentTarget)}
                    className="group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
                    style={{
                      position: 'relative',
                      display: 'block',
                      width: '100%',
                      flexGrow: aspect,
                      marginBottom: `${GAP}px`,
                      padding: 0,
                      border: 'none',
                      background: 'none',
                      color: 'inherit',
                      font: 'inherit',
                      cursor: 'zoom-in',
                    }}
                  >
                    <img
                      src={grid}
                      alt={altFor(i)}
                      loading="lazy"
                      style={{ width: '100%', height: '100%', aspectRatio: `1 / ${aspect}`, objectFit: 'cover', display: 'block' }}
                    />
                    {/* group-hover only applies on devices that can hover, so touch screens never
                        see this overlay and get the caption in the lightbox instead.
                        Hidden from screen readers since the img alt already reads the caption */}
                    <div
                      aria-hidden="true"
                      className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(0, 0, 0, 0.52)',
                        transition: 'opacity 0.25s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: '1rem',
                        pointerEvents: 'none',
                        gap: '0.2rem',
                      }}
                    >
                      {caption && (
                        <span
                          style={{
                            opacity: 0.9,
                            fontSize: '1rem',
                            fontWeight: 400,
                            letterSpacing: '0.02em',
                            lineHeight: 1.4,
                            textAlign: 'center',
                          }}
                        >
                          {caption}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={() => setLightbox(null)}
          // Horizontal swipe flips photos on touch screens
          onTouchStart={e => {
            const t = e.touches[0];
            swipeStartRef.current = { x: t.clientX, y: t.clientY };
          }}
          onTouchEnd={e => {
            const start = swipeStartRef.current;
            swipeStartRef.current = null;
            if (!start || PHOTOS.length < 2) return;
            const t = e.changedTouches[0];
            const dx = t.clientX - start.x;
            const dy = t.clientY - start.y;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) stepLightbox(dx < 0 ? 1 : -1);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.93)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50,
            cursor: 'zoom-out',
          }}
        >
          <img
            src={lightbox}
            alt={altFor(lightboxIdx)}
            onClick={e => e.stopPropagation()}
            style={{
              maxWidth: '92vw',
              maxHeight: '92dvh',
              objectFit: 'contain',
              cursor: 'default',
            }}
          />

          {/* Captions are shown on hover in the grid, so touch screens get them here instead */}
          {getCaption(PHOTOS[lightboxIdx].filename) && (
            <span
              aria-hidden="true"
              className="[@media(hover:hover)]:hidden"
              style={{
                position: 'fixed',
                bottom: '1.5rem',
                left: '1.5rem',
                right: '1.5rem',
                textAlign: 'center',
                opacity: 0.9,
                fontSize: '1rem',
                letterSpacing: '0.02em',
                pointerEvents: 'none',
              }}
            >
              {getCaption(PHOTOS[lightboxIdx].filename)}
            </span>
          )}

          {/* Arrow buttons */}
          {PHOTOS.length > 1 && (
            <>
              <button
                onClick={e => {
                  e.stopPropagation();
                  stepLightbox(-1);
                }}
                aria-label="Previous photo"
                className="icon-button"
                style={{ left: '1.25rem', top: '50%', transform: 'translateY(-50%)', fontSize: '1.5rem' }}
              >
                ←
              </button>
              <button
                onClick={e => {
                  e.stopPropagation();
                  stepLightbox(1);
                }}
                aria-label="Next photo"
                className="icon-button"
                style={{ right: '1.25rem', top: '50%', transform: 'translateY(-50%)', fontSize: '1.5rem' }}
              >
                →
              </button>
            </>
          )}

          {/* Close button */}
          <button
            ref={closeButtonRef}
            onClick={() => setLightbox(null)}
            aria-label="Close"
            className="icon-button"
            style={{ top: '1.25rem', right: '1.5rem', fontSize: '1.25rem' }}
          >
            ✕
          </button>
        </div>
      )}
    </PageShell>
  );
}
