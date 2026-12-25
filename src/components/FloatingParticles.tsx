import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  color: 'primary' | 'accent' | 'ping' | 'upload' | 'download';
}

export function FloatingParticles() {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const colors: Particle['color'][] = ['primary', 'accent', 'ping', 'upload', 'download'];
    const newParticles: Particle[] = [];
    
    for (let i = 0; i < 20; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 2 + Math.random() * 4,
        duration: 15 + Math.random() * 20,
        delay: Math.random() * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
    
    setParticles(newParticles);
  }, []);

  const getColorClass = (color: Particle['color']) => {
    switch (color) {
      case 'primary': return 'bg-primary/30';
      case 'accent': return 'bg-accent/30';
      case 'ping': return 'bg-speed-ping/30';
      case 'upload': return 'bg-speed-upload/30';
      case 'download': return 'bg-speed-download/30';
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Animated gradient orbs */}
      <motion.div
        className="absolute w-[600px] h-[600px] rounded-full bg-primary/5 blur-[100px]"
        animate={{
          x: ['-20%', '10%', '-20%'],
          y: ['-10%', '20%', '-10%'],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{ top: '10%', left: '10%' }}
      />
      <motion.div
        className="absolute w-[500px] h-[500px] rounded-full bg-accent/5 blur-[100px]"
        animate={{
          x: ['10%', '-20%', '10%'],
          y: ['10%', '-10%', '10%'],
          scale: [1, 1.3, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{ bottom: '10%', right: '10%' }}
      />
      <motion.div
        className="absolute w-[400px] h-[400px] rounded-full bg-speed-ping/3 blur-[80px]"
        animate={{
          x: ['-10%', '15%', '-10%'],
          y: ['15%', '-15%', '15%'],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{ top: '40%', right: '30%' }}
      />

      {/* Floating particles */}
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className={`absolute rounded-full ${getColorClass(particle.color)}`}
          style={{
            width: particle.size,
            height: particle.size,
            left: `${particle.x}%`,
            filter: 'blur(1px)',
          }}
          animate={{
            y: ['100vh', '-10vh'],
            x: [
              `${particle.x}%`,
              `${particle.x + (Math.random() - 0.5) * 20}%`,
              `${particle.x}%`,
            ],
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}

      {/* Shooting stars effect */}
      <motion.div
        className="absolute w-1 h-20 bg-gradient-to-b from-primary/50 to-transparent rounded-full"
        style={{ rotate: 45 }}
        animate={{
          x: ['-10vw', '110vw'],
          y: ['-10vh', '110vh'],
          opacity: [0, 1, 0],
        }}
        transition={{
          duration: 2,
          delay: 5,
          repeat: Infinity,
          repeatDelay: 8,
          ease: 'easeOut',
        }}
      />
      <motion.div
        className="absolute w-0.5 h-12 bg-gradient-to-b from-accent/40 to-transparent rounded-full"
        style={{ rotate: 35 }}
        animate={{
          x: ['110vw', '-10vw'],
          y: ['-10vh', '110vh'],
          opacity: [0, 1, 0],
        }}
        transition={{
          duration: 1.5,
          delay: 12,
          repeat: Infinity,
          repeatDelay: 15,
          ease: 'easeOut',
        }}
      />
    </div>
  );
}
