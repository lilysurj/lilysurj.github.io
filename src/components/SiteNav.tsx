import { useRef, useState, type CSSProperties } from 'react';

import { PAGES as NAV_ITEMS, type Page as NavItem } from '../pages';

const REVEAL_AT: Record<NavItem, number> = {
  projects: 490,
  gallery: 640,
  words: 780,
  about: 935,
};

const HIDE_AT: Record<NavItem, number> = {
  about:    215,
  words:    365,
  gallery:  510,
  projects: 660,
};

const StarIcon = ({ style, onAnimationEnd }: { style?: CSSProperties; onAnimationEnd?: () => void }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    style={style}
    onAnimationEnd={onAnimationEnd}
  >
    <path d="M12 0 L13.77 10.23 L24 12 L13.77 13.77 L12 24 L10.23 13.77 L0 12 L10.23 10.23 Z" />
  </svg>
);

export { StarIcon };

export function SiteNav({
  onNavigate,
  onClose,
  onCloseStart,
  startOpen = false,
  hideNavItems = false,
  hideStar = false,
}: {
  onNavigate?: (page: NavItem) => void;
  onClose?: () => void;
  onCloseStart?: () => void;
  startOpen?: boolean;
  hideNavItems?: boolean;
  hideStar?: boolean;
}) {
  const [navOpen, setNavOpen] = useState(startOpen);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [startAngle, setStartAngle] = useState(0);
  const starRef = useRef<HTMLButtonElement>(null);
  const [revealed, setRevealed] = useState<Set<NavItem>>(
    startOpen ? new Set(NAV_ITEMS) : new Set()
  );

  const openNav = () => {
    if (navOpen || isAnimating) return;
    setStartAngle(currentTurn());
    setIsAnimating(true);

    NAV_ITEMS.forEach(item => {
      setTimeout(() => {
        setRevealed(prev => { const next = new Set(prev); next.add(item); return next; });
      }, REVEAL_AT[item]);
    });

    setTimeout(() => {
      setNavOpen(true);
      setIsAnimating(false);
    }, 1200);
  };

  // Angle of the idle turn right now, in (-90, 0]. The pause sits at -90, which looks like 0,
  // so it counts as 0 and the click still gets a full quarter turn.
  const currentTurn = () => {
    if (!starRef.current) return 0;
    const m = new DOMMatrix(getComputedStyle(starRef.current).transform);
    const angle = Math.atan2(m.b, m.a) * 180 / Math.PI;
    const turn = -((((-angle) % 90) + 90) % 90);
    return turn < -89.5 ? 0 : turn;
  };

  const closeNav = () => {
    if (!navOpen || isAnimating) return;
    setIsAnimating(true);
    setIsClosing(true);
    onCloseStart?.();

    NAV_ITEMS.forEach(item => {
      setTimeout(() => {
        setRevealed(prev => { const next = new Set(prev); next.delete(item); return next; });
      }, HIDE_AT[item]);
    });

    setTimeout(() => {
      setNavOpen(false);
      setIsAnimating(false);
      setIsClosing(false);
      onClose?.();
    }, 1200);
  };

  const arrowTransform = isAnimating
    ? undefined
    : navOpen
    ? 'translateX(0) rotate(-90deg)'
    : 'translateX(calc(100vw - 5rem)) rotate(0deg)';

  const arrowAnimation = isAnimating
    ? (isClosing ? 'flyRight 1.2s linear both' : 'flyLeft 1.2s linear both')
    : !navOpen
    ? 'starPulse 3.2s ease-in-out infinite'
    : undefined;

  return (
    <>
      <button
        ref={starRef}
        onClick={navOpen ? closeNav : openNav}
        aria-label={navOpen ? 'Close navigation' : 'Open navigation'}
        style={{
          position: 'fixed',
          // Padding grows the tap area to 44px; the offsets keep the star itself at 1.5rem
          top: 'calc(1.5rem - 6px)',
          left: 'calc(1.5rem - 6px)',
          padding: 6,
          transform: arrowTransform,
          animation: arrowAnimation,
          '--start-angle': `${startAngle}deg`,
          background: 'none',
          border: 'none',
          cursor: isAnimating ? 'default' : 'pointer',
          opacity: hideStar ? 0 : 1,
          visibility: hideStar ? 'hidden' : 'visible',
          transition: 'opacity 0.5s ease, visibility 0.5s',
          zIndex: 60,
          lineHeight: 0,
        } as CSSProperties}
      >
        <StarIcon style={{ width: 32, height: 32 }} />
      </button>

      {/* Phones: span from just past the star to the right edge; the vw insets leave too little room */}
      <nav
        aria-label="Main navigation"
        className="left-[4.5rem] right-5 sm:left-[28vw] sm:right-[25vw]"
        style={{
          position: 'fixed',
          top: '1.5rem',
          height: '2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 55,
        }}
      >
        {NAV_ITEMS.map(item => (
          <button
            key={item}
            onClick={() => onNavigate?.(item)}
            tabIndex={revealed.has(item) ? 0 : -1}
            style={{
              opacity: revealed.has(item) && !hideNavItems ? 1 : 0,
              transition: 'opacity 0.35s ease',
              background: 'none',
              border: 'none',
              // Steps down a little on phones narrower than ~380px so the four items keep some breathing room
              fontSize: 'clamp(0.875rem, 4.2vw, 1rem)',
              fontWeight: 500,
              letterSpacing: '0.03em',
              cursor: 'pointer',
              // Tall enough to tap (44px+) without moving the text
              padding: '0.75rem 0',
            }}
          >
            {item}
          </button>
        ))}
      </nav>
    </>
  );
}
