import { useCallback, useRef } from 'react';

type SoundType = 'start' | 'tick' | 'complete' | 'celebration';

const audioContext = typeof window !== 'undefined' ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;

export function useSoundEffects() {
  const enabledRef = useRef(true);

  const playTone = useCallback((frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.1) => {
    if (!audioContext || !enabledRef.current) return;

    try {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = type;
      
      gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
    } catch {}
  }, []);

  const playSound = useCallback((sound: SoundType) => {
    if (!audioContext || !enabledRef.current) return;

    // Resume context if suspended
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    switch (sound) {
      case 'start':
        // Rising tone
        playTone(440, 0.15, 'sine', 0.08);
        setTimeout(() => playTone(554, 0.15, 'sine', 0.08), 100);
        setTimeout(() => playTone(659, 0.2, 'sine', 0.08), 200);
        break;
        
      case 'tick':
        playTone(800, 0.05, 'sine', 0.03);
        break;
        
      case 'complete':
        // Success chord
        playTone(523, 0.3, 'sine', 0.06);
        playTone(659, 0.3, 'sine', 0.06);
        playTone(784, 0.3, 'sine', 0.06);
        break;
        
      case 'celebration':
        // Victory fanfare
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
          setTimeout(() => playTone(freq, 0.2, 'sine', 0.08), i * 100);
        });
        setTimeout(() => {
          playTone(1047, 0.4, 'sine', 0.1);
          playTone(784, 0.4, 'sine', 0.1);
          playTone(1047, 0.4, 'sine', 0.1);
        }, 500);
        break;
    }
  }, [playTone]);

  const setEnabled = useCallback((enabled: boolean) => {
    enabledRef.current = enabled;
  }, []);

  return { playSound, setEnabled };
}
