import { useRef, useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';

interface TrailItem {
  id: number;
  x: number;
  y: number;
  src: string;
  size: number;
  rotation: number;
}

interface CursorPhotoTrailProps {
  images: string[];
  order?: 'sequential' | 'random';
  maxImages?: number;
  spawnIntervalMs?: number;
  minMovePx?: number;
  imageSizeRange?: [number, number];
  lifespanMs?: number;
  trailZIndex?: number;
  disabled?: boolean;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function CursorPhotoTrail({
  images,
  order = 'sequential',
  maxImages = 6,
  spawnIntervalMs = 80,
  minMovePx = 10,
  imageSizeRange = [120, 180],
  lifespanMs = 600,
  trailZIndex = 50,
  disabled = false,
  children,
  className,
  style,
}: CursorPhotoTrailProps) {
  const [trail, setTrail] = useState<TrailItem[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastSpawnPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastSpawnTimeRef = useRef<number>(0);
  const orderIndexRef = useRef<number>(0);
  const idCounterRef = useRef<number>(0);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  // Load and decode every photo up front so spawning one never waits on the network or decoder
  useEffect(() => {
    images.forEach(src => {
      const img = new Image();
      img.src = src;
      img.decode().catch(() => {});
    });
  }, [images]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  const spawnImage = useCallback(
    (x: number, y: number) => {
      if (images.length === 0) return;

      const src =
        order === 'random'
          ? images[Math.floor(Math.random() * images.length)]
          : images[orderIndexRef.current % images.length];

      if (order === 'sequential') orderIndexRef.current++;

      const [minSize, maxSize] = imageSizeRange;
      const size = minSize + Math.random() * (maxSize - minSize);
      const rotation = (Math.random() - 0.5) * 8;
      const id = ++idCounterRef.current;

      setTrail(prev => {
        const next = [...prev, { id, x, y, src, size, rotation }];
        return next.length > maxImages ? next.slice(next.length - maxImages) : next;
      });

      const timer = setTimeout(() => {
        setTrail(prev => prev.filter(item => item.id !== id));
        timersRef.current.delete(id);
      }, lifespanMs + 50);

      timersRef.current.set(id, timer);
    },
    [images, order, imageSizeRange, maxImages, lifespanMs],
  );

  // iOS Safari doesn't always honor touch-action: none, so a finger drag can still rubber-band
  // the page or start a scroll, which cancels the pointer stream mid-trail. Blocking touchmove stops that.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const blockTouchScroll = (e: TouchEvent) => e.preventDefault();
    container.addEventListener('touchmove', blockTouchScroll, { passive: false });
    return () => container.removeEventListener('touchmove', blockTouchScroll);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || disabled) return;

    // Pointer events cover both mouse and touch; a tap also spawns, since touch has no hover movement
    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      const rect = container.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;

      // Time gate: at most one spawn per spawnIntervalMs.
      // Gap between photos scales naturally with cursor speed —
      // fast cursor travels farther between spawns → larger gaps.
      if (now - lastSpawnTimeRef.current < spawnIntervalMs) return;

      // Distance gate: don't spawn if cursor hasn't moved (e.g. page scroll).
      const last = lastSpawnPosRef.current;
      if (last) {
        const dx = cx - last.x;
        const dy = cy - last.y;
        if (Math.sqrt(dx * dx + dy * dy) < minMovePx) return;
      }

      spawnImage(cx, cy);
      lastSpawnPosRef.current = { x: cx, y: cy };
      lastSpawnTimeRef.current = now;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') handlePointerMove(e);
    };

    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerdown', handlePointerDown);
    return () => {
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [spawnImage, spawnIntervalMs, minMovePx, disabled]);

  return (
    <div
      ref={containerRef}
      className={className}
      // No text selection, loupe, or long-press menu taking over a finger held on the trail
      style={{ position: 'relative', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none', ...style }}
    >
      {children}
      {trail.map(item => (
        <motion.img
          key={item.id}
          src={item.src}
          alt=""
          draggable={false}
          initial={{ x: '-50%', y: '-50%', rotate: item.rotation }}
          animate={{
            opacity: [0, 1, 1, 0],
            scale: [0.82, 1, 1, 0.97],
            x: '-50%',
            y: '-50%',
            rotate: item.rotation,
          }}
          transition={{
            duration: lifespanMs / 1000,
            times: [0, 0.1, 0.78, 1],
            ease: ['easeOut', 'linear', 'easeIn'],
          }}
          style={{
            position: 'absolute',
            left: item.x,
            top: item.y,
            width: item.size,
            height: item.size,
            objectFit: 'cover',
            pointerEvents: 'none',
            userSelect: 'none',
            zIndex: trailZIndex,
          }}
        />
      ))}
    </div>
  );
}
