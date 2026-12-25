import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  rotation: number;
  delay: number;
}

interface CelebrationEffectProps {
  trigger: boolean;
  quality: 'poor' | 'fair' | 'good' | 'excellent';
}

const colors = {
  poor: ['#ef4444', '#f87171', '#fca5a5'],
  fair: ['#f59e0b', '#fbbf24', '#fcd34d'],
  good: ['#10b981', '#34d399', '#6ee7b7'],
  excellent: ['#8b5cf6', '#a78bfa', '#c4b5fd', '#10b981', '#fbbf24'],
};

export function CelebrationEffect({ trigger, quality }: CelebrationEffectProps) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [showBurst, setShowBurst] = useState(false);

  useEffect(() => {
    if (!trigger) return;

    const particleColors = colors[quality];
    const particleCount = quality === 'excellent' ? 60 : quality === 'good' ? 40 : 20;
    
    const newParticles: Particle[] = [];
    for (let i = 0; i < particleCount; i++) {
      newParticles.push({
        id: i,
        x: 50 + (Math.random() - 0.5) * 20,
        y: 30,
        color: particleColors[Math.floor(Math.random() * particleColors.length)],
        size: Math.random() * 8 + 4,
        rotation: Math.random() * 360,
        delay: Math.random() * 0.3,
      });
    }
    
    setParticles(newParticles);
    setShowBurst(true);

    const timer = setTimeout(() => {
      setParticles([]);
      setShowBurst(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, [trigger, quality]);

  if (!showBurst) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      <AnimatePresence>
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            initial={{ 
              x: `${particle.x}vw`, 
              y: `${particle.y}vh`,
              scale: 0,
              rotate: 0,
              opacity: 1,
            }}
            animate={{ 
              x: `${particle.x + (Math.random() - 0.5) * 80}vw`,
              y: `${particle.y + Math.random() * 60 + 30}vh`,
              scale: [0, 1.5, 1],
              rotate: particle.rotation + Math.random() * 720,
              opacity: [1, 1, 0],
            }}
            transition={{
              duration: 2,
              delay: particle.delay,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
            style={{
              position: 'absolute',
              width: particle.size,
              height: particle.size,
              borderRadius: Math.random() > 0.5 ? '50%' : '2px',
              backgroundColor: particle.color,
              boxShadow: `0 0 ${particle.size * 2}px ${particle.color}`,
            }}
          />
        ))}
      </AnimatePresence>

      {/* Central burst */}
      <motion.div
        initial={{ scale: 0, opacity: 0.8 }}
        animate={{ scale: [0, 3, 4], opacity: [0.8, 0.4, 0] }}
        transition={{ duration: 0.8 }}
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full"
        style={{
          background: `radial-gradient(circle, ${colors[quality][0]}40 0%, transparent 70%)`,
        }}
      />
    </div>
  );
}
