# Project Handoff

## Project Overview
Personal website with a "Creation of Adam" halftone intro overlay animation.

## Tech Stack
- React 19 + TypeScript (Vite build)
- Tailwind CSS v4 (`@tailwindcss/vite`)
- No external UI libraries

## Color Tokens
- Background / Klein Blue: `#002FA7`
- Hands / Ivory: `#EEFEEE`

---

## Session: 2026-07-27

### What was done
Created `src/components/IntroOverlay.tsx` — a self-contained React component that ports the existing vanilla `intro.html` animation into the React/TypeScript stack.

### Component: `IntroOverlay`
**File:** `src/components/IntroOverlay.tsx`

**Animation sequence:**
1. On mount: `requestAnimationFrame` triggers opacity fade-in of both hands
2. After 450ms: both hands slide 20 world-units toward each other (left hand right, right hand left) via CSS `left` transition with `cubic-bezier(.4,0,.2,1)` easing over 1.4s
3. On `transitionend` (propertyName: `'left'`) of the left hand: spark fires, overlay fades out (0.9s)
4. After 900ms: component unmounts (`isDismissed = true`)

**World-unit scaling:**
Uses CSS custom property `--u: min(calc(100vw / 1600), calc(100vh / 900))` on the container div. All hand positions and SVG dimensions use `calc(var(--u) * N)`. This keeps both hands identically scaled at all viewport sizes.

**Key positions (world-units, reference canvas 1600×900):**
| Element | top | left (resting) | left (touching) |
|---------|-----|----------------|-----------------|
| Left hand wrap | 286 | 378 | 398 |
| Right hand wrap | 165.8 | 697.6 | 677.6 |
| Spark | 450 | 800 | — |

**SVG data:**
- Left hand: `viewBox="0 0 460 170"` — halftone dot cloud
- Right hand: `viewBox="0 0 460 290"` — halftone dot cloud
- Stored as raw SVG circle string constants, injected via `dangerouslySetInnerHTML` (static authored data, no XSS risk)

**State:**
```ts
const [isVisible, setIsVisible]   = useState(false);  // hands faded in
const [isTouching, setIsTouching] = useState(false);  // hands sliding
const [isFading, setIsFading]     = useState(false);   // overlay fading
const [isDismissed, setIsDismissed] = useState(false); // unmounted
const [sparkFired, setSparkFired]  = useState(false);  // spark animating
const hasContacted = useRef(false);                    // dedupe guard
```

**Skip button:** `fixed bottom-6 right-6 z-50` — calls `dismiss()` which sets `isFading = true` immediately.

**Accessibility:** `role="dialog" aria-modal="true"` on overlay, `aria-hidden="true"` on SVGs and spark, `aria-label="Skip intro"` on button.

---

## Session: 2026-07-27 (update)

### What changed
Resized hands and repositioned them to span from screen edges.

**Previous:** world-unit `--u` system sized hands to fit a 1600×900 canvas; hands were small and centered in the middle of the screen.

**New:** viewport-unit layout — each hand is `55vw` wide, left wrist at `left: 0`, right wrist at `left: calc(100vw - 55vw)`. The `--u` system was removed entirely.

**Key constants** (all in `src/components/IntroOverlay.tsx` lines 1–27):
- `HAND_W = '55vw'`
- `LEFT_H = 'calc(55vw * 170 / 460)'` — exact aspect ratio from viewBox
- `RIGHT_H = 'calc(55vw * 290 / 460)'`
- `LEFT_TOP = 'calc(50vh - 55vw * 164 / 460)'` — places left fingertip at vertical center
- `RIGHT_TOP = 'calc(50vh - 55vw * 284 / 460)'` — places right fingertip at vertical center
- `SLIDE = '6vw'` — how much each hand slides during animation
- `SPARK_LEFT = 'calc(6vw + 55vw * 402 / 460)'` — fingertip meeting point x (~54vw)
- `SPARK_TOP = '50vh'`

**Derivation:** Fingertip coordinates (402, 164) for left and (122, 284) for right come from the original `intro.html` world data: spark at (800wu, 450wu), left touching at (398wu, 286wu), right touching at (677.6wu, 165.8wu). The right hand's shoulder may extend above the viewport on widescreen; `overflow: hidden` clips it.

---

### How to integrate in App.tsx
```tsx
import { useState } from 'react';
import { IntroOverlay } from './components/IntroOverlay';

export default function App() {
  return (
    <>
      <IntroOverlay />
      <main>
        {/* your site content */}
      </main>
    </>
  );
}
```
The overlay mounts on top via `fixed inset-0 z-[100]` and removes itself from the DOM once dismissed — no conditional rendering needed in `App.tsx`.

---

## Session: 2026-07-27 (homepage)

### What was done
Created `src/components/HomePage.tsx` — the post-intro home screen with an animated nav reveal.

### Layout
- Klein Blue (`#002FA7`) full-screen background via `fixed inset-0`
- `lily surjadinata` — `position: fixed; bottom; left`, `font-weight: 900`, `font-size: clamp(2.5rem, 6.5vw, 6rem)`, Inter font
- Arrow icon — outlined left-pointing triangle SVG (`<polygon points="28,2 6,16 28,30">`)
- Nav items — `gallery | projects | blog | about`, spanned across `left: 28vw` → `right: 75vw` via `display: flex; justify-content: space-between`

### Animation: arrow flies right→left on click
Arrow is always `position: fixed; top: 1.5rem; left: 1.5rem`.

| State | transform | animation |
|-------|-----------|-----------|
| Default (closed) | `translateX(calc(100vw - 5rem))` — offsets to top-right | none |
| Animating | `undefined` (keyframe takes over) | `flyLeft 1.2s cubic-bezier(0.4,0,0.2,1) both` |
| Open | `translateX(0)` | none |

`@keyframes flyLeft` in `src/index.css` — tilts -10deg at 20–80% progress, levels at 0% and 100%.

### Nav reveal via setTimeout
Each nav item has `opacity: 0 → 1` via `transition: opacity 0.35s ease`. Items are revealed by adding to a `Set<NavItem>` state after the plane's estimated crossing time:

| Item | x position | reveal delay |
|------|-----------|--------------|
| about | ~75vw | 280ms |
| blog | ~59vw | 480ms |
| projects | ~44vw | 660ms |
| gallery | ~28vw | 860ms |

Items have `tabIndex={-1}` while hidden for a11y.

### Integration
`App.tsx` renders `<HomePage />` behind `<IntroOverlay />` (z-100). Once the overlay unmounts, the homepage is visible.

### onNavigate prop
`HomePage` accepts `onNavigate?: (page: NavItem) => void` for future page routing. Nav buttons call this when clicked.

### Source assets
- `inspo/left-hand.png` — original hand image used to generate SVG dots
- `inspo/right-hand.png` — original hand image
- `inspo/website color palette.png` — color reference
- `intro.html` — working vanilla HTML/CSS/JS prototype (source of truth for animation timing and positions)

---

## Session: 2026-07-27 (nav ordering + routing)

### What changed
- Reordered `NAV_ITEMS` in `HomePage.tsx` to alphabetical left→right: `['about', 'blog', 'gallery', 'projects']`
- Updated `REVEAL_AT` timings to match new positions (plane flies right→left, so rightmost = revealed first):
  | Item | x position | reveal delay |
  |------|-----------|--------------|
  | projects | ~75vw | 280ms |
  | gallery | ~59vw | 480ms |
  | blog | ~44vw | 660ms |
  | about | ~28vw | 860ms |
- Added state-based routing to `App.tsx`: `currentPage: Page | null` state, `onNavigate` prop wired to `HomePage`
- Created `src/components/PageView.tsx` — placeholder page for each nav item with a "return" button that calls `onBack → setCurrentPage(null)`
- No external router added; URL does not change on navigation (can add React Router later if needed)
- PageView fades in via `requestAnimationFrame → opacity 0→1` on mount
- Layout: fixed top bar with "return" (left) + "lily surjadinata" (right, 0.55 opacity), then large `clamp(3rem, 8vw, 7rem)` page title below, "coming soon" placeholder body

---

## Session: 2026-07-27 (gallery)

### What was done
Built a photo gallery page (`src/components/GalleryPage.tsx`) wired to the "gallery" nav item.

### Adding photos
Drop image files into `src/assets/gallery/`. Supported formats: jpg, jpeg, png, webp, gif, avif (any case). No config needed — Vite's `import.meta.glob` auto-discovers them on rebuild.

### Layout
- CSS `columns: 2 280px` masonry grid — photos display at natural aspect ratio, auto-responsive (2 → 1 col as viewport narrows)
- 6px `column-gap` and `margin-bottom` between photos
- Sticky header: "return" (left) + "lily surjadinata" (right), both at 0.55 opacity

### Lightbox
- Click any photo → full-screen dark overlay (0.93 opacity black) with image centered
- ← / → arrow buttons (+ keyboard ArrowLeft/ArrowRight) to navigate between photos
- ✕ close button top-right + Escape key
- Click overlay background to dismiss

### Routing
`App.tsx` checks `currentPage === 'gallery'` first and renders `GalleryPage` directly; other pages still use the `PageView` placeholder shell.

---

## Session: 2026-07-27 (gallery hover captions)

### What changed
Added hover overlay to gallery photos in `src/components/GalleryPage.tsx`.

**Behavior:** hovering a photo fades in a semi-transparent black overlay (`rgba(0,0,0,0.52)`) with the caption anchored to the bottom-left. The overlay has `pointerEvents: none` so clicks still open the lightbox.

**How to add/edit captions:** edit the `DESCRIPTIONS` object at the top of `GalleryPage.tsx`. Keys are image filenames (e.g. `'big_shan.jpeg'`). Leave a key's value as `''` to show no text (just the dark tint). Add new keys for any photos added to `src/assets/gallery/`.

**Refactor:** `PHOTOS` array changed from `string[]` to `{ src: string, filename: string }[]` so the glob module key (original filename) is preserved for caption lookups. All lightbox navigation updated accordingly.

---

## Session: 2026-07-27 (intro overlay — PNG hands)

### What changed
Replaced the SVG halftone dot clouds with real PNG images.

**New assets:**
- `src/assets/left-hand-trans.png` (copied from `inspo/`) — 5250×4054 RGBA, hand content in left 0–47.1% of canvas
- `src/assets/right-hand-trans.png` (copied from `inspo/`) — 5250×4054 RGBA, hand content in right 48.2–100% of canvas

**Layout:**
Both images are set to `width: 100vw`. Because they share the same 5250×4054 canvas size:
- Left hand content occupies 0–47.1vw of the viewport
- Right hand content occupies 48.2–100vw of the viewport
- At "touch" position (both images at `left: 0`) the fingertips are only ~1.1vw apart

**Fingertip pixel positions (used for vertical alignment):**
- Left fingertip: pixel (2471, 2178) → 47.1% x, 53.7% y
- Right fingertip: pixel (2533, 2133) → 48.2% x, 52.6% y

**Constants in IntroOverlay.tsx:**
```ts
const SLIDE      = '6vw';
const SPARK_LEFT = '47.6vw';   // midpoint between fingertips at touch
const SPARK_TOP  = '65vh';

// left wrapper:  top = calc(65vh - 100vw * 2178 / 5250)
// right wrapper: top = calc(65vh - 100vw * 2133 / 5250)
```

**Animation:**
- Left hand: rest → `left: -6vw`, touch → `left: 0`
- Right hand: rest → `left: 6vw`, touch → `left: 0`
- Same timing as before (fade-in → 450ms → 1.4s slide → spark → 0.9s fade out)

**Removed:** `LEFT_DOTS`, `RIGHT_DOTS` SVG circle string constants and all `dangerouslySetInnerHTML` usage.

---

## Session: 2026-07-27 (intro overlay — vertical alignment + overlap bug)

### What changed
Updated `src/components/IntroOverlay.tsx` constants (lines 19–27) to fix vertical fingertip alignment. Current values:

```ts
const HAND_W     = '55vw';
const LEFT_H     = 'calc(55vw * 170 / 460)';
const RIGHT_H    = 'calc(55vw * 290 / 460)';
const LEFT_TOP   = 'calc(65vh - 55vw * 164 / 460)';  // Adam's fingertip (cy=164) sits at 65vh
const RIGHT_TOP  = 'calc(65vh - 23vw)';               // God's visual fingertip row at same y — TUNED EMPIRICALLY
const SLIDE      = '6vw';
const SPARK_LEFT = 'calc(48vw)';
const SPARK_TOP  = 'calc(65vh - 3.5vw)';
```

**Why 65vh not 50vh:** the right hand's shoulder (upper-right of SVG) was clipping into view at 50vh vertical center; shifting to 65vh moves both hands lower so the shoulder exits above the viewport cleanly.

**Why RIGHT_TOP = `calc(65vh - 23vw)`:** The previous value `calc(65vh - 55vw * 284 / 460)` used cy=284 as the vertical reference, which is the wrist/base of the right hand, not the fingertip. The true visual fingertip of the right hand (God's hand) in the SVG is near cy≈165. `23vw = 55vw * 165/390` (empirically tuned). This brings God's fingertip to the same screen y as Adam's.

**Result:** vertical placement is confirmed correct by user.

---

### Open bug: hands overlap when touching

**Symptom:** When the animation completes, the two hand images visually overlap completely rather than just meeting at the fingertips.

**Root cause — geometry:**

At touch position:
- Left hand: `left: 6vw` → covers screen 6vw–61vw (width 55vw)
- Right hand: `left: 39vw` → covers screen 39vw–94vw (width 55vw)
- Overlap zone: 39vw–61vw = **22vw** of overlap

The fingertips meet at ~54vw (screen left + SLIDE + 402/460 × 55vw), which is inside the overlap zone. But the ARMS of both hands also extend into this zone:
- Left arm body occupies 6–54vw; the portion 39–54vw (15vw) is in the overlap zone
- Right arm body occupies 54–94vw; the portion 54–61vw (7vw) is in the overlap zone

In addition, the right hand SVG has forearm dots at low cx values (cx=5–135 at cy=135–175) due to the arm's diagonal sweep. These appear in the overlap region and visually collide with the left hand's arm dots.

**Dot cloud structure of right hand (RIGHT_DOTS):**
- The arm sweeps diagonally top-right → bottom-left
- Uppermost dots: cx=445–455, cy=15 (shoulder, top-right of SVG)
- The arm's leftmost reach: cx=5, cy=165 (forearm row); cx=65–125, cy=135
- Fingertip cluster: cx=115–135, cy=265–285
- So the body of the right arm occupies almost the entire SVG width

**Why the original intro.html didn't have this problem:**
In the original `--u` system on a 1600×900 canvas, each hand was 460wu × (1px/1wu) = 460px at 1600px viewport width = 28.75vw. The overlap zone was only ~11vw, and at that small size the sparse fingertip dots barely overlapped visually. At 55vw the overlap is 22vw — double — and arm body dots from both hands fill the zone.

**Potential fixes to evaluate:**
1. **`clip-path` on each hand wrapper** — clip the left hand at its fingertip x, clip the right hand at its fingertip x. This is the cleanest approach; halftone dots taper naturally at the fingertip so the hard edge is invisible.
   - Left wrapper: `clip-path: inset(0 calc(55vw * 48/460) 0 0)` — trims rightmost 48/460 ≈ 10% (after fingertip at x=402, keep up to ~x=412)
   - Right wrapper: `clip-path: inset(0 0 0 calc(55vw * 112/460))` — trims leftmost 112/460 ≈ 24% (before fingertip at x=122, keep from ~x=112)
   - Both clips should sit at the SVG `left` property level (the `<div>` wrapper, not the `<svg>`)
2. **Reduce HAND_W** — smaller hands won't overlap as much, but the user explicitly wanted hands spanning the full screen width
3. **CSS `mix-blend-mode: screen`** on the SVGs — would blend overlapping ivory dots into a brighter merged color rather than stacking opaquely; may look intentional/artistic

---

## Session: 2026-07-27 (cursor photo trail)

### What was done
Added a reusable cursor photo trail effect component — images spawn near the cursor as the user moves the mouse, then fade out.

### New files
- `src/components/CursorPhotoTrail.tsx` — the reusable component
- `src/components/CursorPhotoTrailDemo.tsx` — full-screen demo wired to gallery images

### Dependency added
`framer-motion` — used for `AnimatePresence` + `motion.img` enter/exit animations.

### Component API
```tsx
<CursorPhotoTrail
  images={string[]}           // image src array (required)
  order="sequential"|"random" // default: sequential
  maxImages={6}               // max concurrent trail items
  spawnDistancePx={80}        // min mouse travel (px) before next spawn
  spawnIntervalMs={80}        // min time (ms) between spawns
  imageSizeRange={[120, 180]} // [min, max] px size per item
  lifespanMs={600}            // ms before exit animation starts
  style={...}                 // applied to the container div
  className={...}
>
  {children}  {/* rendered inside the same container */}
</CursorPhotoTrail>
```

Container has `position: relative`; trail images are `position: absolute`, `pointer-events: none`, `z-index: 50`. Each image is a square (`object-fit: cover`) with a random ±10° rotation.

### Animations (Framer Motion)
- **Enter:** opacity 0→1, scale 0.8→1 over 150ms
- **Exit:** opacity 1→0, scale 1→0.9, y drifts up 28px over 300ms
- `AnimatePresence` handles mount/unmount transitions

### Throttling
Two independent gates — both must pass for a spawn:
1. Time: ≥ `spawnIntervalMs` since last spawn
2. Distance: ≥ `spawnDistancePx` Euclidean distance from last spawn position

### Cleanup
- Each spawned item schedules its own `setTimeout` (keyed by id in `timersRef: Map<number, ReturnType<typeof setTimeout>>`)
- `useEffect` cleanup clears all pending timers on unmount

### Demo page
`CursorPhotoTrailDemo` is wired as the default page in `App.tsx` (initial state `'trail-demo'`).
To return to normal site: change `useState<Page | null>('trail-demo')` → `useState<Page | null>(null)` in `App.tsx:12`.

---

## Session: 2026-07-27 (cursor trail — homepage integration + equal spacing)

### What changed

**Equal spacing fix (`CursorPhotoTrail.tsx`):**
Replaced the dual time+distance throttle with path interpolation. `lastSpawnPosRef` now tracks the position of the *last spawned image* (not the raw cursor). On each `mousemove`:
1. Compute Euclidean distance from `lastSpawnPos` to current cursor.
2. If < `spawnDistancePx`, do nothing (remainder carries over).
3. Otherwise, spawn `floor(dist / spawnDistancePx)` images equally spaced along the segment.
4. Update `lastSpawnPos` to the last spawned position — the sub-interval remainder carries into the next event.

This makes spacing constant at any cursor speed. Fast cursor movement spawns multiple images in a single event; slow movement accumulates distance across events.

Removed `spawnIntervalMs` prop (no longer needed). Added `trailZIndex` prop (default: 50).

**Homepage integration (`HomePage.tsx`):**
- Outer `<div className="fixed inset-0 overflow-hidden">` replaced with `<CursorPhotoTrail style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: '#002FA7' }}>`.
- Gallery images loaded via `import.meta.glob` (same pattern as `GalleryPage.tsx`).
- Arrow button bumped to `z-index: 60`, nav to `z-index: 55` — both stay above trail images at z-50.
- h1 set to `z-index: 1` so trail photos float over the title (intentional heatbureau.com aesthetic).
- Trail images have `pointer-events: none`; nav/button clicks work regardless of z-order.

**App.tsx:** Reverted to `null` default page, removed `trail-demo` routing and `CursorPhotoTrailDemo` import.

---

## Session: 2026-07-27 (nav bar background strip)

### What changed
Added a `position: fixed` background strip at the top of `HomePage.tsx` that sits between the photo trail and the nav text.

**Element:** `<div>` with `top: 0, left: 0, right: 0, height: 4rem, background: #002FA7, zIndex: 50, pointerEvents: none`

**Z-index stack:**
| Layer | zIndex |
|-------|--------|
| Photo trail images | 1 (trailZIndex prop) |
| Name h1 | 2 |
| Nav bar background strip | **50** |
| Nav text | 55 |
| Arrow button | 60 |

The strip is the same Klein Blue as the page background, so it's invisible against the background but blocks photos from bleeding through the menu area. `pointerEvents: none` ensures clicks pass through to nav buttons.

---

## Session: 2026-07-28 (return button text)

### What changed
Changed the return button label on subpages from `re★urn` → `return★` in both `src/components/GalleryPage.tsx` (line 89) and `src/components/PageView.tsx` (line 63). The `StarIcon` now appears after the word "return" instead of inside it.

---

## Session: 2026-07-28 (photo trail spacing + star icon + nav close animation)

### Photo trail spacing
`spawnDistancePx` in `HomePage.tsx` increased from `100` → `150` to reduce photo overlap.

### Star icon replacing plane arrow
Replaced `PlaneArrow` SVG (outlined triangle polygon) with `StarIcon` — a white-filled 4-pointed sparkle star.

**SVG:** `viewBox="0 0 24 24"`, `fill="white"`. Path: `M12 0 L13.77 10.23 L24 12 L13.77 13.77 L12 24 L10.23 13.77 L0 12 L10.23 10.23 Z` (outer r=12, inner r≈2.5 at 45° — very sharp/elongated points).

**Used in two places:**
1. The nav trigger button: `width: 32, height: 32`
2. Inline in the `<h1>` name: `"lily surj" + <StarIcon style={{ width: '0.75em', height: '0.75em' }} /> + "dinata"` — replaces the first "a" in surjadinata. Wrapped in `<span style={{ display: 'inline-flex', alignItems: 'center' }}>`.

### flyLeft animation update (rotation before flight)
`@keyframes flyLeft` in `index.css` updated to spin the star −90° in place before flying:
```css
0%   { transform: translateX(calc(100vw - 5rem)) rotate(0deg);   timing: ease-in-out }
25%  { transform: translateX(calc(100vw - 5rem)) rotate(-90deg); timing: linear }
100% { transform: translateX(0) rotate(-90deg); }
```
- 0–25% (0–300ms): rotates in place at right side
- 25–100% (300–1200ms): flies left, stays rotated

Static `navOpen` transform updated to `'translateX(0) rotate(-90deg)'` so rotation persists after animation ends.

### REVEAL_AT timings recalculated
Old timings assumed pure linear flight from 0ms. Now flight starts at 300ms (after rotation phase).
Formula: `t = 300 + (95 - vw) / 95 * 900`

| Item | vw | reveal delay |
|------|----|-------------|
| projects | ~75vw | 490ms |
| gallery | ~59vw | 640ms |
| blog | ~44vw | 780ms |
| about | ~28vw | 935ms |

### Close (flyRight) animation — reverse nav
Added `closeNav()` function and `isClosing` state. Clicking the star when open plays the reverse:

**`@keyframes flyRight`** (`index.css`):
```css
0%   { transform: translateX(0) rotate(-90deg); timing: ease-in-out }
25%  { transform: translateX(0) rotate(0deg);   timing: linear }
100% { transform: translateX(calc(100vw - 5rem)) rotate(0deg); }
```

**`HIDE_AT`** — when each item's opacity fade starts on close. Values are timed so the fade (350ms duration) completes exactly as the star arrives: `t_hide = t_arrive - 350ms` where `t_arrive = 300 + vw / 95 * 900`.

| Item | vw | hide delay |
|------|----|-----------|
| about | ~28vw | 215ms |
| blog | ~44vw | 365ms |
| gallery | ~59vw | 510ms |
| projects | ~75vw | 660ms |

Button `onClick` now toggles: `navOpen ? closeNav : openNav`. Cursor is `pointer` unless `isAnimating`.

### Menu bar opacity tied to revealed set
The nav background strip now has `opacity: revealed.size > 0 ? 1 : 0` with `transition: 'opacity 0.35s ease'`. It fades in when the first word appears (open) and fades out when the last word is removed from `revealed` (close).

---

## Session: 2026-07-28 (title star double-click spin)

### What changed
The star in "lily surj★dinata" (`<h1>` in `HomePage.tsx`) now spins 360° when double-clicked.

**Implementation:**
- Added `starSpinning: boolean` state to `HomePage`.
- `StarIcon` now accepts an optional `onAnimationEnd` prop (forwarded to the `<svg>`).
- The star is wrapped in a `<span role="img" aria-label="star">` with `pointerEvents: 'auto'` (overrides the parent `h1`'s `pointerEvents: 'none'`) and an `onDoubleClick` handler.
- On double-click: sets `starSpinning = true`. On `animationEnd`: resets to `false`.
- Applied animation: `starNameSpin 0.6s ease-in-out` (added to `src/index.css`).

**Keyframe (`index.css`):**
```css
@keyframes starNameSpin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}
```

---

## Session: 2026-07-28 (about page links)

### What changed
Two phrases in `src/components/AboutPage.tsx` are now hyperlinks:
- **"harvey mudd"** → `https://www.hmc.edu/` (opens in new tab)
- **"listening to house music"** → `https://music.youtube.com/@lilys2891?si=xOIeaIJDe79_4GIW` (opens in new tab)

Both use `color: inherit` and `textDecorationColor: rgba(255,252,238,0.4)` to keep the subtle underline style consistent with the ivory palette.

---
## 2026-08-13 — Smoother cursor photo trail animation

**File changed:** `src/components/CursorPhotoTrail.tsx`

**What changed:**
- Removed `AnimatePresence` and the three-state `initial`/`animate`/`exit` pattern
- Fixed transform conflict: `transform: 'translate(-50%, -50%)'` in inline `style` was fighting framer-motion's own transform system (which manages `scale` and `rotate`). Moved centering to framer-motion's `x: '-50%'` / `y` keyframes.
- Replaced with a single keyframe `animate` that drives the full photo lifecycle: quick pop-in (easeOut), gentle upward float while alive (linear), soft fade-out (easeIn)
- Keyframe shape: `opacity [0→1→1→0]`, `scale [0.82→1→1→0.97]`, `y ['-44%'→'-50%'→'-55%'→'-60%']`
- Timer buffer increased by 50ms so DOM removal never races the animation end

## 2026-11-12
- Launched local dev preview (`npm run dev`) at http://localhost:5173/. No code changes.
- Removed the star from "lily surjadinata" on the home page (HomePage.tsx: dropped StarIcon, double-click spin state; removed unused `starNameSpin` keyframes from index.css).

## 2026-11-18 — Persistent loading screen between pages
- New `src/components/PageLoader.tsx`: full-screen Klein Blue overlay with a spinning/pulsing ivory star (`loaderSpin` keyframes in `index.css`). It's mounted once in `App.tsx`, so it never remounts and the animation keeps running smoothly through every transition.
- `App.tsx`: all navigation (nav items, back/close, the about→gallery link) goes through `transitionTo`. It fades the loader in (300ms), swaps the page while the screen is covered, then waits at least 700ms and for the destination's assets to load (gallery: first 12 photos) before fading out. A token ref makes sure only the most recent navigation wins if someone clicks fast.
- Follow-up: the loader is now just a blank Klein Blue screen with the menu star (32px, same `top: 1.5rem` track as SiteNav) shooting left→right across the top in a loop (`loaderShoot` keyframes, replaced `loaderSpin`).
- Fix: going back to home no longer shows the loader — SiteNav's close animation already shoots the star across, so `handleBack` swaps straight to HomePage (and cancels any in-flight transition).
- Back-to-home: SiteNav now has an `onCloseStart` prop (fired when the star starts flying right), threaded through About/Gallery/PageView as `onBackStart`. App sets `blanking`, which shows PageLoader in `blank` mode — instantly, no star, z-index 58 so the nav star (z 60) flies over a blank Klein Blue screen. On `onClose` the home page swaps in and the blank layer fades out.
- Fix: the blank back-to-home screen was hiding the nav star (each page root is `position: fixed`, so the star's z-index is trapped in the page's stacking context). Blank mode now draws its own star at the nav star's position running the same `flyRight 1.2s` animation, on a z-index 100 blank Klein Blue layer.
- Fix: the loader's shooting star looped even while the loader was hidden, so on show it appeared mid-pass (~3/4 across) and then went again. PageLoader now bumps a `run` counter each time it becomes visible and keys the star on it, so every show starts a fresh pass from the left.
- Shooting star pass shortened to 1s so it matches the loader's ~1s on-screen time (700ms min + 300ms fade-out): one pass per normal transition, keeps looping only if loading runs long.

## 2026-11-18 — Commit & deploy
- Committed loader work as `4f9f695` and pushed to main; GitHub Pages deploy workflow completed successfully. `.claude/` left untracked (local settings).

## 2026-11-18 — Cursor trail uses every gallery photo
- `src/galleryMeta.ts`: removed the film/digi/iphone grouping (`DEFAULT_TAG`, `DIGI_FILES`, `IPHONE_FILES`, `getTag`), which nothing else used after the camera tags came off the gallery. `FILM_PHOTOS` is now `TRAIL_PHOTOS`, which is just every photo in `src/assets/gallery/`.
- `HomePage.tsx` now imports `TRAIL_PHOTOS`.
- Follow-up: `TRAIL_PHOTOS` is now a random 7 gallery photos (Fisher–Yates shuffle in `pickRandom`). It's picked when the module loads, so you get a new set on every page reload and the same set while you move between pages.
- Fix for cursor-trail lag: the trail was showing full-size originals (around 20 MP, up to 6.8 MB) at about 240px. Added `vite-imagetools` (dev dependency, registered in `vite.config.ts`). `galleryMeta.ts` now imports a second glob with `?w=480&format=webp`, so every photo in `ALL_PHOTOS` gets a `thumb`, and `TRAIL_PHOTOS` uses the thumbs (35–110 KB each). The gallery still uses the originals. `CursorPhotoTrail` now preloads and `decode()`s its images on mount. `npm run build` passes.

## 2026-11-18 — Commit & deploy
- Committed the gallery photo swap (removed big_shan, hackathon, hochsgiving, tiernan; added boston, bpl, rufus, the_odessey) and the cursor-trail work (no camera grouping, random 7 per load, WebP thumbnails, preloading). Pushed to main to trigger the GitHub Pages deploy. `.claude/` left untracked (local settings).
- Removed the leftover `hochsgiving.jpeg` caption from `galleryMeta.ts` (that photo was deleted).
- About page copy edited for readability (AboutPage.tsx): smoother wording in paragraphs 1–2, removed a stray space inside the "house music" link, and fixed "edu !" to "edu!".
- Committed the caption cleanup and About copy edit, and pushed to main to deploy.
- About page: added the Palantir summer 2027 internship sentence (reworded to "i'll also be interning at palantir in summer 2027.") and the user's "i swim" edit. Committed and pushed to deploy.
- Renamed the "blog" nav item/page id to "words" (App, About, Gallery, Home, PageView, SiteNav). Committed and pushed to deploy.

## 2026-11-18 — Mobile optimization
- Nav (`SiteNav.tsx`): below 640px the links span from just past the star to the right edge (Tailwind `left-[4.5rem] right-5`, desktop keeps `28vw`/`25vw`). Link text uses `clamp(0.875rem, 4.2vw, 1rem)`, which is 1rem from ~380px up. Buttons got `0.5rem` vertical padding for bigger tap targets.
- Home (`HomePage.tsx`): name font is `clamp(min(2.5rem, 11vw), 6.5vw, 6rem)`, which is the same as before above ~360px and shrinks with the viewport below that. Trail photos are 110–150px on screens ≤640px (desktop stays 180–240). `touchAction: 'none'` lets finger drags draw the trail.
- `CursorPhotoTrail.tsx`: switched `mousemove` to `pointermove` (mouse + touch). A touch tap also spawns a photo.
- Gallery: the grid now uses 800px WebP copies (`grid` in `galleryMeta.ts`, via vite-imagetools) instead of the 2–7 MB originals. The loader preloads those. The lightbox still shows originals. The lightbox has swipe left/right, shows the caption on touch screens (`[@media(hover:hover)]:hidden`), and uses `92dvh`. Prev/next logic is merged into `stepLightbox`.
- About: photo imported as `?w=1120&format=webp` (3.4 MB PNG → 72 KB). `minHeight` is `100dvh`. New `src/imagetools.d.ts` types `*format=webp` imports.
- `index.html`: `theme-color` #002FA7. `index.css`: no tap highlight, no text-size inflation.
- Verified with headless Chrome at 320/375/1280 (home, open nav, about, gallery, lightbox). Desktop looks the same. Not committed.

## 2026-11-18 — Cursor trail source
- Answered where the cursor photo trail idea came from: heatbureau.com (commit e59458e "Tune photo trail to match heatbureau spacing and flow"; also noted in this log next to the h1 z-index change). No code changes.

## 2026-11-18 — Gallery photo order
- `galleryMeta.ts`: `ALL_PHOTOS` now has a fixed order. `TOP` is arlington, new_york, boston, vets, friends. `MIDDLE` is bpl, green_beach, metro. `BOTTOM` is foothill_blvd. The other photos are split in half, one half before the middle group and one half after. Each photo also gets an `aspect` from the grid WebP's dimensions (`as: 'img'` query).
- `GalleryPage.tsx`: CSS `columns` filled each column top to bottom, so array order didn't match what you see. It's now a JS masonry of flex columns: each photo goes into the shortest column, which fills left to right. The column count follows the old `columns: 4 140px` rule and updates on resize. Images get `aspectRatio` so the layout doesn't shift while they load.
- `vite.config.ts`: imagetools' default `include` is case-sensitive, so `boston.JPG` and `friends.JPG` were never resized (the grid and trail served the 3–4 MB originals). Made the regex case-insensitive.
- Checked: build and lint pass. A simulated layout at 4 columns gives top row arlington / brooklyn bridge / boston / morg + zoe, big bear under boston, and foothill blvd at the bottom of the tallest column. Not checked in a browser. Not committed.
- Explained how to preview locally (`npm run dev` → http://localhost:5173 → gallery). No code changes.
- Committed the gallery order, row-filling grid, and .JPG resize fix (plus the earlier 'sunflower by post malone' caption edit), then pushed to main to deploy. `.claude/` left untracked.
- Installed GitHub CLI (gh 2.105.0) into ~/.local/bin (no Homebrew on this machine). Then, at the user's request, created ~/.zshrc (none existed) with ~/.local/bin on PATH. Already logged in as lilysurj.

## 2026-11-18 — Per-page URLs question
- User asked about real URLs like `/gallery`. Today nav is React state in `App.tsx` (`currentPage`), so the URL never changes. Explained the plan: sync `currentPage` with the URL using the History API (no router dependency, keeps the loader transitions), plus a build step that copies `dist/index.html` into `dist/gallery/index.html` etc. so GitHub Pages serves direct links. No code changes yet.
- User ran `source ~/.zshrc`, so `gh` now works in their current terminal.

## 2026-11-18 — Per-page URLs
- `App.tsx`: pages now have real URLs (`/about`, `/words`, `/gallery`, `/projects`). The first page comes from `location.pathname` (trailing slash ignored, since GitHub Pages redirects `/gallery` to `/gallery/`). `transitionTo` and `handleBack` call `history.pushState`. A `popstate` listener runs the normal loader transition for browser back/forward. `PAGES` const replaces the `Page` union there.
- `vite.config.ts`: new `pageRoutes` build plugin copies `dist/index.html` to `dist/<page>/index.html` so direct links work on GitHub Pages. Its `PAGE_ROUTES` list must match `PAGES` in App.tsx.
- Checked: build and lint pass. Served `dist` with a plain static server: `/gallery` 301s to `/gallery/` and renders 21 images, `/about/` renders the About page, `/` renders home. Back/forward buttons not tested in a real browser. Not committed.
- Committed (f465686 "Give each page its own URL") and pushed to main to deploy. `.claude/` left untracked.
- Deploy run 44451686037 succeeded. Live: https://lilysurj.github.io/gallery 301s to /gallery/ (200), /about/ returns 200.

## 2026-11-18 — New gallery photo
- Committed and pushed `les_cocottes.JPG` with caption 'les cocottes' (user added both). Build passed and generated the resized WebP copies.

## 2026-11-18 — About copy rewrite
- `AboutPage.tsx`: replaced the bio with the user's new text ("i've done research...", "in summer 2027, i'll be interning at palantir.", "outside the lab", "i also love wordle, and i'm usually listening to", email line without the "!"). Kept the harvey mudd, infragard, film photography (gallery) and house music links. Build and lint pass. Committed and pushed to deploy.

## 2026-11-18 — Metro photo update
- User replaced `metro.jpeg` with a new `metro.JPG` and updated its caption key. Also changed `MIDDLE` in `galleryMeta.ts` to `metro.JPG` so it keeps its pinned middle spot. Build and lint pass. Committed and pushed to deploy.

## 2026-11-18 — Metro under arlington
- `galleryMeta.ts`: moved `metro.JPG` from `MIDDLE` to second in `TOP`, and added a `STACKED` set. Photos in it get `stacked: true`.
- `GalleryPage.tsx`: `layoutColumns` puts a stacked photo in the same column as the photo before it instead of the shortest column. Plain reordering would have put metro under boston, since the landscape boston photo leaves that column shortest.
- Checked: build and lint pass. Headless Chrome on the built site at 1280/500/375px shows column 1 as arlington, metro, then the rest. Committed and pushed to deploy.

## 2026-11-19 — Nye caption key
- User's `git commit` with no message aborted; the staged `galleryMeta.ts` change (caption key `'nye'` → `'nye.jpg'`) was committed as 1a5af98 "Fix nye caption filename" and pushed. Also explained that pushes to `main` auto-deploy via `.github/workflows/deploy.yml` (GitHub Pages).

## 2026-11-19 — Remove STACKED
- User no longer cares about exact photo order, just TOP/MIDDLE/BOTTOM groups. Removed `STACKED` and the `stacked` photo field from `galleryMeta.ts`, and the stacked-column special case from `layoutColumns()` in `GalleryPage.tsx`. No shuffling added. Build and lint pass. Not committed yet.

## 2026-11-19 — Fixed cursor trail photos
- `galleryMeta.ts`: replaced the random 7-photo trail pick with a hard-coded `TRAIL` list: new_york.jpeg, boston.JPG, metro.JPG, getty.jpeg, bpl.jpg, seine.jpeg, megan_and_peen.jpeg (brooklyn bridge, boston public garden, sunflower, getty, bpl, seine, scripps). Missing files are skipped. Build and lint pass. Not committed yet (along with the STACKED removal).

## 2026-11-19 — Even gallery bottom
- User: one photo always hung alone below the rest of the grid. `GalleryPage.tsx` `layoutColumns()` now places the last `2 × columns` photos tallest-first (so short landscape ones fill the final gaps), and the grid stretches: columns are flex columns with `alignItems: stretch`, each photo `flexGrow: aspect`, img `height: 100%` + `objectFit: cover`. Shorter columns' photos grow (slightly cropped in the grid; lightbox still shows full photo) so every column ends at the same line.
- Checked: build and lint pass; headless Chrome at 1440/900/500px shows flush column bottoms. Not committed yet (with STACKED removal and fixed trail).

## 2026-11-19 — Commit
- Committed and pushed 98bfa59: gallery column bottoms, STACKED removal, fixed trail, plus user's new `blue_angels.jpg` and `slo.JPG`. Note: caption key is `'slo.jpg'` but the file is `slo.JPG`, so that caption won't show until the key matches (flagged to user).

## 2026-11-19 — SLO caption
- `galleryMeta.ts`: caption key `'slo.jpg'` → `'slo.JPG'` to match the file, and fixed "obisbo" → "obispo". Build passes. Not committed yet (commit attempt was blocked pending the user's go-ahead).
- User committed and pushed it themselves as bf02673.

## 2026-11-19 — Remove home header bar
- Removed the solid blue 6rem band behind the nav on the home page (`showOverlay` in `SiteNav.tsx`, only used by `HomePage.tsx`); deleted the prop entirely. Nav links and star stay, and still sit above the cursor trail (z 55/60 vs trail z 1). Build and lint pass. Not committed yet.
- Pushed on top of the user's GitHub commit ccc4702 that deleted les_cocottes.JPG (pulled with rebase, file stays deleted).

## 2026-11-19 — Remove les cocottes caption
- Deleted the leftover `'les_cocottes.JPG'` caption from `galleryMeta.ts` (photo was deleted on GitHub in ccc4702). Build passes. Not committed or pushed, per user.

## 2026-11-19 — Split-flap name
- Replaced the hover wiggle on the home page name with a split-flap effect. `HomePage.tsx` has a new `FlapLetter` component: each tile flips through random letters every 70ms (a quick top-hinged `rotateX` drop, `nameFlap` keyframes in `index.css`) and then lands on its real letter. Plays on load from the left and again on hover from the letter nearest the cursor. Skipped for touch hover and for prefers-reduced-motion.
- Each tile only flips through letters about as wide as its final one (`FLAP_CHAR_GROUPS`), since Inter isn't monospaced and wide letters spilled over the narrow `l`/`i` slots. The real letter stays in the flow, hidden, so the name's width never shifts.
- Removed the `nameWave` CSS. Checked: build and lint pass; headless Chrome frames show it mid-flip and settled. Not committed yet.

## 2026-11-19 — Split-flap: load only, slower
- Removed the hover replay (the `onPointerEnter` handler and the run/origin state) so the name only flaps once on load, left to right. Slowed it down: `FLAP_TICK_MS` 70 → 130 and the `nameFlap` flip 70ms → 120ms, so the whole name settles in about 1.7s. Build and lint pass. Not committed yet.

## 2026-11-19 — Split-flap: slower flips, same total
- User liked the ~1.7s total but each flip felt too fast. Fewer, slower flips: `FLAP_TICK_MS` 130 → 250, `nameFlap` 120ms → 220ms, `FLAP_MIN_FLIPS` 4 → 3, `FLAP_STAGGER_FLIPS` 0.6 → 0.27 (last letter: 7 flips × 250ms ≈ 1.75s). Build and lint pass. Not committed yet.

## 2026-11-19 — Split-flap: anagrams of the name
- Flaps now show rearrangements of the name instead of random letters. `HomePage.tsx` drives one shared tick (`setTimeout` per tick in `HomePage`); `scrambleName(tick)` keeps settled letters in place and shuffles the unsettled ones among their own slots, narrow letters (`NARROW_LETTERS`) only with narrow ones so nothing spills. Every frame is an anagram of "lily surjadinata". `FlapLetter` is now presentational. Timing unchanged (250ms ticks, ~1.75s total); reduced motion starts fully settled.
- Checked: build and lint pass; headless Chrome mid-frame showed "lily sdtiuajanra", final frame the real name. Not committed yet.

## 2026-11-19 — Split-flap: full tumble
- Each flip is now a full turn instead of a drop-in from the top: `nameSpin` rotates `rotateX(90deg → -270deg)` linearly over one tick (center origin, `backface-visibility: hidden`), so a letter comes in from the top, passes the viewer, goes down through the bottom and around the back before the next one comes in. On its settle tick the real letter does `nameLand` (90deg → 0, 260ms ease-out) so it stops facing the viewer. Tick length is passed to CSS as `--flap-tick`.
- To keep each turn from feeling rushed and the total about the same: `FLAP_TICK_MS` 250 → 300, `FLAP_STAGGER_FLIPS` 0.27 → 0.17 (3–6 turns per letter, ~1.8s total). Added `animated` to the flap state so reduced motion doesn't play the landing.
- Checked: build and lint pass; headless frames show anagram frames and the settled name. Headless screenshots don't capture the rotation itself, so the motion is unverified by eye. Not committed yet.

## 2026-11-19 — Split-flap: landing motion for every flip
- User only liked the final landing, not the full tumble on the scrambled letters. Removed `nameSpin`/`.name-letter-spin` and the `--flap-tick` variable; every scrambled flip now uses the same `nameLand` motion (in from the top, `rotateX(90deg → 0)`, 260ms ease-out, center origin) as the final letter. Timing constants unchanged (300ms ticks, ~1.8s total). Build and lint pass. Not committed yet.

## 2026-11-19 — Hide menu star until name loads
- `SiteNav.tsx`: new `hideStar` prop (opacity 0 + visibility hidden, 0.5s fade). `HomePage.tsx` passes `hideStar` while the split-flap is still running, so the star fades in once the name is settled. Not applied when `startOpen` (coming back from a page with the nav already open), so the nav close/return animation isn't broken.
- Checked: build and lint pass; headless Chrome shows no star at 1s, star at 3.5s. Not committed yet.

## 2026-12-11 — HMC link
- `AboutPage.tsx`: "harvey mudd" link now points to https://www.hmc.edu/about/facts/. Build passes. Committed only that file (1358706) and pushed to main; GitHub Pages deploy succeeded. The other uncommitted changes (HomePage, SiteNav, galleryMeta, index.css) were left uncommitted.

## 2026-12-11 — Palantir link
- `AboutPage.tsx`: linked "palantir" to https://www.palantir.com/ (same target/rel/linkStyle as the other bio links). Build passes. Not committed or pushed yet.
- `AboutPage.tsx`: reworded to "i've done national security work with infragard and the doj" (infragard link kept). Build passes. Not committed or pushed yet.
- Committed both About edits as feda5e5 (only `AboutPage.tsx`) and pushed; deploy run 48853494987 succeeded and the live bundle has both changes. Other local changes still uncommitted.

## 2026-12-11 — Split-flap tiles
- Home name: each letter (and the space) now sits on a rounded dark-blue (#00227A) tile with a thin hinge line across the middle while the split-flap runs; tiles fade out (700ms, 250ms delay) once the name settles. CSS pseudo-elements in `index.css` (`.name-tiles`, `.name-tiles-done`), class toggled in `HomePage.tsx`. Reduced-motion users never see tiles. Build passes; checked with headless Chrome screenshots mid-animation and after. Not committed.
- Reworked per user (ref: Reddit 6-character split-flap build): every tile is now the same width (0.66em) while flipping, and each flip is hinged at the middle (old top half falls, new bottom half swings down; 130ms each). Scramble no longer groups narrow/wide letters. After the last letter lands the tiles fade and each cell eases from tile width to the letter's own width (measured at that moment), so the settled name has normal spacing. On narrow screens the tile row scales down to fit while flipping. Star now waits for `done` (one tick after the last landing). Build + lint pass; headless screenshots at 1280px mid-flip and settled look right. Phone width not truly verified (headless Chrome's minimum window is wider than 375px). Not committed.
- Committed the split-flap animation (HomePage, SiteNav, index.css) as e61d6e0 and pushed; deploy succeeded and live bundle has it. `galleryMeta.ts` (les_cocottes caption cleanup) and `handoff.md` still uncommitted.
- Split-flap now only plays on a fresh load of home: `animated` also requires `!startOpen` (App sets `returnedFromPage` on every route back to home: nav close, nav link, browser back). Build + lint pass; fresh load still flips (headless screenshot). Not committed.
- Committed as 209c160 and pushed; deploy succeeded.

## 2026-12-11 — Custom 404 page
- New `src/components/NotFoundPage.tsx`: Klein blue/ivory like the other pages, nav bar open (`SiteNav startOpen`), big "4✦4" with the nav star slowly spinning in place of the 0 (`starSpin` in `index.css`, turned off for reduced motion), the line "this page drifted off somewhere. it might have moved, or it never existed." and a "take me home" link that goes home with the loader transition.
- `App.tsx`: `isKnownPath` (home or one of PAGES); a `notFound` state shows the 404 page for any other path, including when you get there with browser back/forward. `pushPath` now also pushes when you leave an unknown path, so going home from /whatever changes the URL to /.
- `vite.config.ts`: build also copies `index.html` to `dist/404.html`, which GitHub Pages serves for missing paths, so they load the app and show this page.
- Checked: build + lint pass; ran `vite preview` with headless Chrome on /nope/missing (1280px) and /xyz (500px) and both rendered correctly. Didn't test clicking through in a real browser. Not committed.
- Cursor trail now waits for the split-flap: `CursorPhotoTrail` has a `disabled` prop (no pointer listeners while true); `HomePage` passes `disabled={!done}`. When the flap is skipped (coming back to home, reduced motion) `done` is already true, so the trail works right away. Build + lint pass. Not committed.
- Started `vite preview` on http://localhost:4173 so the user can try the 404 page (e.g. /some-missing-page) before pushing.
- Committed as 209c160 (only the startOpen line) and pushed; first Pages deploy failed on GitHub's side ("Deployment failed, try again later"), re-ran the failed job and it succeeded. Meanwhile other uncommitted edits appeared that weren't made by this session (App.tsx, CursorPhotoTrail.tsx, HomePage.tsx +1 line, index.css, vite.config.ts, new NotFoundPage.tsx); left untouched.
- 404 page reworked per user: heading is "404" with the spinning star to its right at 0.525em (25% smaller than the original 0.7em); removed the "drifted off" line and the nav bar (`NotFoundPage` now only takes `onHome`); link text "back to home". Build + lint pass. Preview still running at localhost:4173. Not committed.
- Pushed: f1d0410 (404 page: NotFoundPage, App, index.css, vite.config) and 71ea032 (cursor trail waits for split-flap). Deploy succeeded. Stopped the local preview server. `galleryMeta.ts` and `handoff.md` still uncommitted.
- `AboutPage.tsx`: bio line now "i've done national security work with infragard and the doj, and research in nlp and secure memory." Build passes. Not committed.
- Committed the about line as 4d61e50 (only `AboutPage.tsx`) and pushed; deploy succeeded. `galleryMeta.ts` and `handoff.md` still uncommitted.

## 2026-12-13 — Removed stale scaffold permission rules
- User ran `cp -r /tmp/pw-scaffold/src/* …/src/` after seeing the startup "allow rule … allows any option at its *" warning, thinking it was an instruction. It failed harmlessly (`/tmp/pw-scaffold` no longer exists), so no files changed.
- Removed both `cp -r /tmp/pw-scaffold/...` allow rules from `.claude/settings.local.json` (leftovers from the initial scaffold) so the warning goes away. `galleryMeta.ts` and `handoff.md` still uncommitted.

## 2026-12-13 — Projects page with prana and walkwise
- New `src/components/ProjectsPage.tsx` (same blue/ivory layout as About) listing prana and walkwise, each with a short lowercase blurb in the user's voice (no em dashes) and links: prana → GitHub (aidanchen00/la_hacks) + YouTube demo; walkwise → GitHub (kavyaummethala/WalkWise). Projects live in a `PROJECTS` array at the top of the file.
- `App.tsx` routes `projects` to `ProjectsPage` (PageView placeholder now only used for `words`). Build + lint pass. Not viewed in a browser. Not committed.
- Added Prana Devpost link (https://devpost.com/software/prana-29zosj) and "we built it at accelathon." to the walkwise blurb. Build + lint pass. Not committed.
- WalkWise blurb now ends "we built it at accelathon and won best technical." (moved the accelathon line to the end). Build passes. Not committed.
- Started `vite preview` at http://localhost:4173 and opened /projects for the user to check.
- Cut the corny 9pm/grandma line from the prana blurb; it now ends "we built it at la hacks 2026." Rebuilt; preview at localhost:4173 serves the new build.
- Projects layout: links now sit in a column to the right of each blurb (`.project-row` grid, paragraph max 640px, 4rem gap); on screens ≤640px they drop back under the paragraph in a row. Tightened top padding and spacing between projects. Build + lint pass; checked with headless screenshots at 1440px and 420px (the 420px shot looked cut off on the right, same as the nav, likely headless Chrome's minimum window width). Not committed.
- Projects page now has two big headings, "research" (secure memory: CXL/gem5/SPEC CPU2017 at Pomona's computer architecture lab with Prof. Samuel Thomas, link 'lab' → https://pomona-pcal.github.io/) and "hackathons" (prana, walkwise). Data split into RESEARCH and HACKATHONS arrays. Blurb text is the user's own. Build + lint pass. Not committed.
- Added 'survivor nlp' under research (CMC stats lab, ~900 confessionals, 8 themes; links github → STATS-Lab-at-CMC/survivor-data-analysis, lab → statslabatcmc.com). Tightened the user's draft. Build + lint pass. Not committed.
- Removed the survivor nlp github link; only 'lab' remains. Build passes. Not committed.
- Rewrote all four project blurbs to be more technical (secure memory: encryption/verification latency + placement policies; survivor: nlp scoring + theme vs. longevity; prana: gpt-4o-mini router, 9 fetch.ai agents, world id; walkwise: 0–100 score, 70/30 crime/lighting weights, 150m). Build passes. Not committed.
- User edited walkwise blurb to "we built it at the claremont accelathon and won best technical product." Keep that wording. Rebuilt; preview at localhost:4173. Not committed (ProjectsPage.tsx, App.tsx; galleryMeta.ts still separate).
- Inspired by teammate Aidan's site: each project now has small outlined topic tags under its name and an optional muted "built with …" stack line under the blurb (none for survivor nlp, stack unknown). WalkWise stack taken from its package.json/README. Blurbs unchanged. Build + lint pass; headless screenshot at 1440px looks right. Not committed.
- Tags are now plain text joined with ' · ' (no pill borders). Build passes. Not committed.
- Filled in walkwise stack from hackathons/Accelathon- (package.json, server.js API calls): react, vite, express, mapbox gl js, mapbox directions + geocoding, la open data (lapd crime + street lights), besttime, claude haiku 4.5. Build passes. Not committed.
- Projects page nav items now fade out after scrolling 80px, same as gallery (`isScrolled` + `hideNavItems` on SiteNav). Build passes. Not committed.
- Rewrote survivor nlp blurb from ~/Downloads/survivor_exploratory_analysis (1).py: inductive n-gram/tf-idf/co-occurrence exploration → weighted keyword lexicons for 8 constructs → per-player mean scores correlated with within-season longevity percentile; identity-divided seasons (Panama age+gender, Cook Islands race) vs standard. Added stack line python, pandas, scikit-learn, matplotlib. Build passes. Not committed.
- Project paragraphs now take ~2/3 of the width (`.project-row` columns 2fr / 1fr, links in the right third). Phone layout unchanged. Build passes. Not committed.
- Section headings (research, hackathons) shrunk 25%: clamp(2.5rem, 6vw, 4.5rem) → clamp(1.875rem, 4.5vw, 3.375rem). Build passes. Not committed.
- Projects content left padding 1.5rem → 4.5rem so the fixed star (left 1.5rem, 32px) never overlaps text when scrolling; matches the phone nav's left-[4.5rem]. Build passes. Not committed.

## 2026-12-13 — Shared page shell + type scale
- `index.css`: `:root` tokens `--klein`, `--ivory`, `--page-gutter: 4.5rem` (clears the fixed nav star so it never crosses text). Shared classes: `.page`/`.page-visible` (fixed blue page + fade-in), `.page-content` (padding 7rem 1.5rem 4rem gutter), type scale `.page-title`, `.section-title`, `.item-title`, `.body-text`, `.meta-text`, and `.text-link` (works on <a> and <button>).
- New `src/components/PageShell.tsx`: fade-in, open SiteNav, nav links fade after 80px scroll, optional `hideNav` (gallery lightbox). Exports `PageProps`. `SiteNav` now exports `type Page`.
- About, Projects, Gallery, PageView (words) use PageShell; NotFoundPage uses `.page`/`.page-content`/`.page-title`/`.text-link`. Duplicate Page types, fade-in effects, and inline font styles removed. About now also fades the nav on scroll (it comes from the shell).
- Gallery photo grid stays edge to edge (no gutter; it's photos, not text); its empty-state text uses the gutter.
- Small visual change: tags and "built with" lines share `.meta-text` (opacity 0.6; were 0.7 / 0.55).
- tsc, build, lint pass; headless screenshots of about/projects/gallery/404 look right. Not committed.

## 2026-12-13 — Dedup cleanup (colors, page list, styles)
- Colors defined once in `index.css` `@theme` (`--color-klein`, `--color-klein-dark`, `--color-ivory`; also gives Tailwind classes `bg-klein`/`text-ivory`). `body` sets klein background + ivory text, so components inherit instead of repeating hex codes. Star SVGs use `fill="currentColor"`. Link underline uses `color-mix(... currentColor 40% ...)`. Only one-off black lightbox overlays and the unused demo still have literal colors.
- IntroOverlay skip button used `#EEFEEE` (looked like an ivory typo); now `text-ivory`.
- One list of pages: new `src/pages.ts` (`PAGES`, `Page`), used by App, SiteNav, PageShell, PageView, and `vite.config.ts` (added to tsconfig.node include). Removed the "keep in sync" duplicates.
- Project entries moved to `src/projects.ts`; ProjectsPage is just layout.
- Inline `<style>` blocks (About, Projects) moved into `index.css` (`.project-row`, `.project-links`, about mobile rules). Gallery lightbox arrows/close share `.icon-button` (hover via CSS, no JS handlers).
- Deleted unused Vite boilerplate: `src/App.css`, `src/assets/react.svg`, `src/assets/vite.svg` (git rm). `CursorPhotoTrailDemo.tsx` is also unused; left it, asked user.
- tsc, build, lint pass; home + projects screenshots render. Fade-in now starts from blue instead of white since body is blue. Not committed.

## 2026-12-13 — Nav star rotates instead of pulsing
- `starPulse` keyframes (`index.css`) now rotate the closed nav star 0→90deg over the first 40% of the 2s loop (where it used to grow and shrink), then hold until the loop restarts. No scale change. The star is four-fold symmetric, so jumping from 90deg back to 0deg at the loop point doesn't show. Kept the keyframe name so SiteNav needs no change. Not committed.
- Follow-up: user still saw the pulse because the server on :4173 is `vite preview`, which serves the old `dist/` build. Rebuilt; `dist` CSS now has the rotate keyframes. Use `npm run dev` for live changes, or rebuild before checking preview.
- Doubled the pause between star turns: loop 2s → 3.2s, turn ends at 25% (still 0.8s), pause now 2.4s (was 1.2s). Rebuilt `dist`.
- Committed all pending work (shared page shell/styles cleanup + star rotation) as 2efae35 and pushed to main; GitHub Pages deploy ran.

## 2026-12-13 — Nav star always turns left, click continues mid-turn
- Idle loop `starPulse` now turns 0 → -90deg (left), matching the open turn.
- `flyLeft` starts from `var(--start-angle)`. On click, SiteNav reads the star's live angle (`DOMMatrix` of computed transform), normalized to (-90, 0]; the pause at -90 counts as 0 so it still gets a full quarter turn.
- `flyRight` (close) now turns -90 → -180 (left) instead of back to 0 (right); -180 looks the same as 0.
- Verified headless: click at -32 → continues -32 → -90 smoothly; close turns -90 → -180. Note Playwright's normal `.click()` waits for the element to stop moving, so test mid-turn clicks with `el.click()` in evaluate. tsc/lint/build pass. Not committed or pushed.
- Committed and pushed to main (deploys via GitHub Pages).

## 2026-12-13 — Copyright footer
- Added `<footer className="page-footer meta-text">© 2026 lily surjadinata</footer>` at the end of `PageShell`, so it shows at the bottom of every inner page (about, projects, gallery, words). Not on the home page (full-screen name + trail, nothing to scroll to).
- `.page-footer` in `index.css`: left padding uses `--page-gutter` to line up with page text; small meta-text style (0.9rem, 60% opacity).
- Year is fixed at 2026 (first publication), not computed.
- tsc, lint, build pass; `dist` rebuilt. No visual check (Playwright isn't installed here). Not committed.
- Follow-up: the footer made the about page always scroll, because its content was `minHeight: 100dvh` and the footer sat below that. Now `.page` is a flex column, about content is `flex: 1 0 auto`, and `.page-footer` has `margin-top: auto`, so content + footer share one screen (on other short pages the footer also sits at the bottom). Estimated about height at 1280 wide is ~635px, which should fit a 1366×768 laptop (~650px browser viewport). Not checked on screen: the Chrome extension wasn't connected and Playwright isn't installed. Rebuilt `dist`. Not committed.
- Committed and pushed as 6b22766 (deploys via GitHub Pages).

## 2026-12-13 — Mobile pass
- Checked every page (home, about, projects, gallery, words, 404, lightbox) at 320×568 and iPhone 14 (390) with Playwright: no horizontal overflow, and layouts were already fine.
- Lightbox used the original photos (4–7 MB each, 63 MB total). `galleryMeta.ts` `imageModules` now builds WebP copies capped at 2400px on the long edge (`fit: inside`, `withoutEnlargement`). Largest is now ~860 KB, and `dist` is 12 MB. Originals are no longer shipped.
- Tap targets raised to 44px: nav star gets 6px padding with top/left moved back 6px, so the star is still drawn at 1.5rem and the fly/turn keyframes are unchanged; nav links padding 0.5rem → 0.75rem; `.icon-button` (lightbox arrows/close) min 44×44, centered.
- `.icon-button:hover` only under `@media (hover: hover)`, so a tap doesn't leave it lit.
- Left as is: the 4.5rem `--page-gutter` takes ~22% of a 320px screen, but it keeps the fixed star off the text.
- tsc, lint, build pass. Not committed.

## 2026-12-13 — Photo trail glitchy with a finger
- Couldn't reproduce in Chrome touch emulation: touch and mouse drags gave the same event counts and photo spacing. So the glitch is likely iOS Safari behavior, not the trail logic.
- `CursorPhotoTrail.tsx`: non-passive `touchmove` listener that calls `preventDefault` (iOS doesn't always honor `touch-action: none`, so a drag could rubber-band or scroll and cancel the pointer stream). Container also gets `user-select: none` and `-webkit-touch-callout: none` so a held finger doesn't bring up the selection loupe or long-press menu.
- Verified with Playwright: the touch drag still spawns photos and tapping the nav star still opens the nav. tsc and lint pass. Not tested on a real phone. Not committed.
- Not changed: photos spawn centered under the finger, so a finger covers part of each new photo. Could offset them upward for touch if that's part of the issue.

## 2026-12-14 — Name letters overlapping on phones
- The trail now works on the user's iPhone. But after the split-flap finished, the name's letters overlapped on phones.
- Cause: on narrow screens the tile row is `scale(tileScale)` while flipping. When the name settles, `HomePage` measures each letter with `getBoundingClientRect`, which includes that scale (the transform is only starting its 700ms ease back). So each letter's settled width came out ~1–4px too narrow. Desktop never scales, so it was unaffected. The earlier mobile screenshots ran with reduced motion (no flap), so they missed it.
- Fix: divide out the current scale (`nameRef` rect width / `offsetWidth`) before converting to em.
- Verified with Playwright: iPhone 14 slots now match letter widths exactly (were -1.1 to -3.8px each); desktop still matches. tsc and lint pass. Not committed.
- Committed and pushed as 2a29f62 (deploys via GitHub Pages).

## 2026-12-14 — Added andy to projects
- New `STARTUPS` list in `src/projects.ts` with andy (tags, blurb, stack as given by the user, `site` link to https://www.shopandy.app/).
- `ProjectsPage` now renders three sections: startups (first), research, hackathons.
- tsc, lint, build pass; `dist` rebuilt. No visual check. Not committed.

## 2026-12-14 — LinkedIn on about page
- About page contact line now reads "reach out at lsurjadinata [at] hmc [dot] edu or on linkedin." with `linkedin` linking to https://www.linkedin.com/in/lilysurjadinata/ (same `text-link` style, new tab).
- tsc, lint, build pass; `dist` rebuilt. No visual check. Not committed.

## 2026-12-14 — GitHub and Instagram on about page
- Contact line now: "reach out at lsurjadinata [at] hmc [dot] edu, or find me on linkedin, github, and instagram." Links: https://www.linkedin.com/in/lilysurjadinata/, https://github.com/lilysurj, https://www.instagram.com/lilysurj/ (all `text-link`, new tab).
- tsc, lint, build pass; `dist` rebuilt. No visual check (line is longer, may wrap; about page is meant to fit one laptop screen). Not committed.

## 2026-12-14 — Local preview
- Started the Vite dev server in the background at http://localhost:5173/ so the user can check the andy entry and the about page links.

## 2026-12-14 — New about photo
- About photo swapped to the NYC riverfront shot (user's `P1140588 2.jpg`), copied to `src/assets/lily-nyc.jpg`. Same 4:3 ratio as before, still served as 1120px WebP via `?w=1120&format=webp`.
- Old `src/assets/lily.png` removed from the repo (deletion staged; still in git history).
- tsc, lint, build pass; dev server hot-reloaded. Not committed.
- Committed and pushed as 6d9b8b8 (andy entry, about links, new photo; deploys via GitHub Pages).

## 2026-12-14 — Reverted about photo
- User wanted the old photo back. Restored `src/assets/lily.png` from git (6d9b8b8~1), removed `src/assets/lily-nyc.jpg`, pointed `AboutPage` import back at `lily.png`.
- tsc, lint, build pass. Not committed (the NYC photo is still live until this is pushed).
- Committed and pushed as 4991ad2 (deploys via GitHub Pages).

## 2026-12-15 — Checked about photo
- User asked where the about photo was. Confirmed `lily.png` in HEAD is byte-identical to the pre-NYC original (6d9b8b8~1) and the live site serves it (lily-BJfQltLX.webp, 200). No changes.

## 2026-12-15 — Efficiency / best-practices review
- Read-only review, no code changes. Main findings: framer-motion only used for cursor trail (~1/3 of 110KB gzip JS); stray `src/components/hike.jpg` (not in gallery, so its caption is orphaned); `ducks.jpg` pin vs `ducks.jpeg` file; gallery re-lays out whole grid on every hover; grid tiles are non-focusable divs with empty alt; no meta description/OG tags or per-page titles; about img lacks width/height; dead code (CursorPhotoTrailDemo, IntroOverlay, contactStarGrow); reduced-motion only covers starSpin; ~68MB of full-size originals tracked in git.
- Saved the review to `review.md` in the project root (not committed).

## 2026-12-15 — Fixed review.md items 1–11 (one agent per item)
- 1: `galleryMeta.ts` bottom pin `ducks.jpg` → `ducks.jpeg`.
- 2: `git mv src/components/hike.jpg src/assets/gallery/` — now in the gallery with its "hike" caption (unpinned).
- 3: Photo trail uses CSS (`.trail-photo` + `@keyframes trailPhoto` in index.css, same timing/easing); framer-motion uninstalled. JS 343.9 KB / 109.9 KB gzip → 223.2 KB / 71.2 KB.
- 4: Gallery hover state removed; caption overlay is CSS `group-hover` (touch unchanged); column layout `useMemo`'d on column count.
- 5: Lightbox preloads neighbours (i±1, wraparound) while open.
- 6: About `<img>` gets `width={1120} height={840}` + `height: auto`.
- 7: index.html meta description, OG + Twitter tags (https://lilysurj.github.io/), new `public/og.jpg` (1200×630 crop of lily.png); per-page `document.title` set in App.tsx.
- 8: Gallery tiles are `<button>`s with ivory focus-visible outline; alt text from captions; lightbox has role=dialog/aria-modal, focus moves in on open and back on close, grid `inert` while open.
- 9: Reduced motion now also stops nav star pulse/flight, loader shoot (replaced by opacity fade), and the photo trail (disabled in HomePage).
- 10: Deleted CursorPhotoTrailDemo.tsx, IntroOverlay.tsx, hand PNGs, `contactStarGrow`, stale comments in App.tsx. Possibly unused, left alone: `public/icons.svg`, exported `Project` type.
- 11: 16 gallery originals resized to 3000px long edge (q88); gallery JPEGs 66.75 → 44 MB. lily.png (2000×1500) untouched. Originals backed up in the session scratchpad (`original-photos/`). History not rewritten — committing adds ~26 MB to .git; user deciding whether to keep.
- lint + `npm run build` (tsc -b + vite) pass on the combined result; `dist` rebuilt. Only item 3 was browser-tested (Playwright, synthetic touch). Not committed.

## 2026-12-15 — Removed site description
- User doesn't want a description for now: deleted the `description`, `og:description` and `twitter:description` meta tags from index.html. Title, og:image and other preview tags kept. Build passes; `dist` rebuilt. Not committed.

## 2026-12-15 — Reverted item 11 (photo resizing)
- User chose to keep the full-size originals. Restored all 16 resized gallery photos (and hike.jpg) to their originals via `git checkout -- src/assets/gallery`; all 21 byte-identical to the backup. Gallery back to 66 MB. hike.jpg move is still staged. Build passes; `dist` rebuilt. Not committed.
- Committed and pushed as 73167b8 (deploys via GitHub Pages). review.md left untracked.

## 2026-12-15 — Nav star fades on scroll, gutter removed
- `PageShell` now passes `hideStar={isScrolled}` to `SiteNav`, so on subpages the star fades out with the nav links after 80px of scroll and comes back when you scroll up.
- Removed the `--page-gutter` (4.5rem) token; `.page-content` and `.page-footer` are back to a plain 1.5rem left padding. Build passes. Not committed.
