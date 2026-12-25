import { useMemo } from 'react';

interface Particle {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  color: string;
}

const COLORS = [
  'hsl(var(--primary) / 0.35)',
  'hsl(var(--accent) / 0.35)',
  'hsl(var(--speed-download) / 0.3)',
  'hsl(var(--speed-upload) / 0.3)',
];

/**
 * Ambient floating particles.
 *
 * PERFORMANCE: pure CSS transform/opacity keyframes (compositor-only,
 * no per-frame JS) and a small fixed count (8) so mid-range devices
 * stay smooth. Hidden entirely in lite mode and while a test runs.
 */
export function FloatingParticles() {
  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: 8 }, (_, id) => ({
        id,
        left: Math.random() * 100,
        size: 3 + Math.random() * 3,
        duration: 16 + Math.random() * 14,
        delay: Math.random() * 12,
        color: COLORS[id % COLORS.length],
      })),
    []
  );

  return (
    <div className="particles" aria-hidden="true">
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            background: p.color,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
