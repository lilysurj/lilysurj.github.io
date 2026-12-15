import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CursorPhotoTrail } from './CursorPhotoTrail';
import { TRAIL_PHOTOS } from '../galleryMeta';
import { SiteNav } from './SiteNav';

type NavItem = 'about' | 'words' | 'gallery' | 'projects';

const NAME = 'lily surjadinata';
const FLAP_TICK_MS = 300;
// Every letter flips at least this many times, plus a few more the farther right it is
const FLAP_MIN_FLIPS = 3;
const FLAP_STAGGER_FLIPS = 0.17;
// Like a real board, every tile is the same width while flipping (wide enough for Inter Black's widest letters)
const TILE_WIDTH_EM = 0.66;
// Keeps the row of tiles off the screen edges on phones
const TILE_ROW_MARGIN_PX = 32;

const FLAP_SETTLE_TICKS = Array.from(NAME).map((_, index) => FLAP_MIN_FLIPS + Math.round(index * FLAP_STAGGER_FLIPS));
const FLAP_TOTAL_TICKS = Math.max(...FLAP_SETTLE_TICKS);
// One extra tick after the last letter lands, so its flip finishes before the tiles fade
const FLAP_DONE_TICK = FLAP_TOTAL_TICKS + 1;

function shuffle<T>(items: T[]) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// What the name shows at `tick`: settled letters stay put, and the rest swap places among
// themselves, so every frame is an anagram of the name
function scrambleName(tick: number) {
  const shown = Array.from(NAME);
  const slots = shown
    .map((_, index) => index)
    .filter(index => NAME[index] !== ' ' && tick < FLAP_SETTLE_TICKS[index]);
  const letters = shuffle(slots.map(index => NAME[index]));
  slots.forEach((index, i) => { shown[index] = letters[i]; });
  return shown;
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// One split-flap tile. Each change flips like the real mechanism: the old letter's top half falls
// forward on the middle hinge, uncovering the new top half, then the new bottom half swings down over the old one.
// The real letter stays in the flow (invisible while flipping) to hold the baseline.
function FlapLetter({ letter, from, to, flipping, tick }: { letter: string; from: string; to: string; flipping: boolean; tick: number }) {
  return (
    <>
      <span style={{ visibility: flipping ? 'hidden' : 'visible' }}>{letter}</span>
      {flipping && (
        <span key={tick}>
          <span className="name-flap name-flap-top">{to}</span>
          <span className="name-flap name-flap-bottom">{from}</span>
          <span className="name-flap name-flap-top name-flap-fall">{from}</span>
          <span className="name-flap name-flap-bottom name-flap-rise">{to}</span>
        </span>
      )}
    </>
  );
}

export function HomePage({ onNavigate, startOpen = false }: { onNavigate?: (page: NavItem) => void; startOpen?: boolean }) {
  // Flaps in once on a fresh load of the home page, settling left to right; coming back from a page it's already settled
  const [flap, setFlap] = useState(() => {
    const animated = !startOpen && !prefersReducedMotion();
    const tick = animated ? 0 : FLAP_DONE_TICK;
    const shown = scrambleName(tick);
    return { tick, animated, previous: shown, shown };
  });
  const done = flap.tick >= FLAP_DONE_TICK;

  useEffect(() => {
    if (done) return;
    const id = setTimeout(() => {
      setFlap(({ tick, animated, shown }) => ({ tick: tick + 1, animated, previous: shown, shown: scrambleName(tick + 1) }));
    }, FLAP_TICK_MS);
    return () => clearTimeout(id);
  }, [flap.tick, done]);

  // Each letter's own width (in em), read once the name settles so the tiles can ease back to normal spacing
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [settledWidths, setSettledWidths] = useState<number[] | null>(null);
  useLayoutEffect(() => {
    if (!done || !flap.animated || !nameRef.current) return;
    // On phones the row is still scaled down here (its transform is only starting to ease back),
    // and getBoundingClientRect includes that, so divide it out or every letter comes out too narrow
    const scale = nameRef.current.getBoundingClientRect().width / nameRef.current.offsetWidth;
    setSettledWidths(letterRefs.current.map(letter => {
      if (!letter) return TILE_WIDTH_EM;
      return letter.getBoundingClientRect().width / scale / parseFloat(getComputedStyle(letter).fontSize);
    }));
  }, [done, flap.animated]);

  // Equal tiles make the name wider than its normal spacing, so on narrow screens the row shrinks to fit while flipping
  const nameRef = useRef<HTMLSpanElement>(null);
  const [tileScale, setTileScale] = useState(1);
  useLayoutEffect(() => {
    if (!nameRef.current) return;
    const fontSize = parseFloat(getComputedStyle(nameRef.current).fontSize);
    const rowWidth = NAME.length * TILE_WIDTH_EM * fontSize;
    setTileScale(Math.min(1, (window.innerWidth - TILE_ROW_MARGIN_PX) / rowWidth));
  }, []);

  const cellWidth = (index: number) => {
    if (!flap.animated) return undefined;
    return `${settledWidths ? settledWidths[index] : TILE_WIDTH_EM}em`;
  };

  // Desktop-sized trail photos would cover most of a phone screen
  const isSmallScreen = window.matchMedia('(max-width: 640px)').matches;
  // Photos chasing the pointer are a lot of motion; skip the trail entirely
  const reduceMotion = prefersReducedMotion();

  return (
    <CursorPhotoTrail
      images={TRAIL_PHOTOS}
      order="sequential"
      maxImages={10}
      spawnIntervalMs={80}
      minMovePx={10}
      imageSizeRange={isSmallScreen ? [110, 150] : [180, 240]}
      lifespanMs={1400}
      trailZIndex={1}
      disabled={!done || reduceMotion}
      style={{
        position: 'fixed',
        inset: 0,
        overflow: 'hidden',
        background: 'var(--color-klein)',
        // Let finger drags draw the trail instead of panning or zooming the page
        touchAction: 'none',
      }}
    >
      {/* Coming back from a page the nav is already open, so only hold the star back on a fresh load */}
      <SiteNav startOpen={startOpen} hideStar={!startOpen && !done} onNavigate={onNavigate} />

      {/* Name — deliberately below trail z-index so photos can float over it */}
      <h1
        style={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '0 1rem',
          // The 2.5rem floor would overflow phones narrower than ~360px, so shrink with the viewport there
          fontSize: 'clamp(min(2.5rem, 11vw), 6.5vw, 6rem)',
          fontWeight: 900,
          lineHeight: 1,
          letterSpacing: '-0.02em',
          margin: 0,
          userSelect: 'none',
          pointerEvents: 'none',
          zIndex: 2,
        }}
      >
        {/* Each letter sits on a split-flap tile while flipping; the tiles fade once the name settles */}
        <span
          ref={nameRef}
          aria-label={NAME}
          className={done ? 'name-tiles name-tiles-done' : 'name-tiles'}
          style={{
            whiteSpace: 'nowrap',
            display: 'inline-block',
            transform: done ? 'none' : `scale(${tileScale})`,
            transition: 'transform 700ms ease',
          }}
        >
          {Array.from(NAME).map((letter, index) => (
            <span key={index} className="name-letter" aria-hidden="true" style={{ width: cellWidth(index) }}>
              <span ref={element => { letterRefs.current[index] = element; }}>
                {letter === ' '
                  ? '\u00a0'
                  : (
                    <FlapLetter
                      letter={letter}
                      from={flap.previous[index]}
                      to={flap.shown[index]}
                      flipping={flap.animated && flap.tick <= FLAP_SETTLE_TICKS[index]}
                      tick={flap.tick}
                    />
                  )}
              </span>
            </span>
          ))}
        </span>
      </h1>
    </CursorPhotoTrail>
  );
}
