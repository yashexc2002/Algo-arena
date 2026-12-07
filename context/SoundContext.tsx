'use client';

import { createContext, useContext, useState, useEffect, useRef } from 'react';

type SoundType = 'click' | 'hover' | 'coin' | 'boss';

interface SoundContextType {
  isSoundOn: boolean;
  toggleSound: () => void;
  playSound: (type: SoundType) => void;
}

const SoundContext = createContext<SoundContextType | undefined>(undefined);

const playBgm = (bgm: HTMLAudioElement | null) => {
  if (!bgm || bgm.error) return;

  bgm.play().catch((error) => {
    if (
      error instanceof DOMException &&
      (error.name === 'NotSupportedError' || error.name === 'NotAllowedError')
    ) return;
    console.error("BGM Play Error: ", error);
  });
};

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [isSoundOn, setIsSoundOn] = useState(true);
  
  const audioCtxRef = useRef<AudioContext | null>(null);
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const interactionDone = useRef(false);
  const soundOnRef = useRef(true);

  useEffect(() => {
    const saved = localStorage.getItem('dsa-sound');
    const initialSoundState = saved === null ? true : saved === 'true';
    setIsSoundOn(initialSoundState);
    soundOnRef.current = initialSoundState;

    const bgm = new Audio('/bgm.wav');
    bgm.loop = true;      
    bgm.volume = 0.15;    
    bgmRef.current = bgm;
    if (soundOnRef.current) {
      playBgm(bgm);
    }

    const startBgmInvisibly = () => {
      if (!interactionDone.current) {
        interactionDone.current = true;
        if (soundOnRef.current) {
          playBgm(bgm);
        }
        document.removeEventListener('click', startBgmInvisibly);
        document.removeEventListener('keydown', startBgmInvisibly);
      }
    };

    document.addEventListener('click', startBgmInvisibly);
    document.addEventListener('keydown', startBgmInvisibly);

    return () => {
      document.removeEventListener('click', startBgmInvisibly);
      document.removeEventListener('keydown', startBgmInvisibly);
      bgm.pause();
      bgm.src = '';
    };
  }, []);

  const initAudio = () => {
    if (!audioCtxRef.current) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      audioCtxRef.current = new AudioContextClass();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  const toggleSound = () => {
    initAudio();
    interactionDone.current = true;

    setIsSoundOn((prev) => {
      const newState = !prev;
      soundOnRef.current = newState;
      localStorage.setItem('dsa-sound', String(newState));
      
      if (newState) {
        playBgm(bgmRef.current);
      } else {
        bgmRef.current?.pause();
      }
      
      return newState;
    });
  };

  const playSound = (type: SoundType) => {
    if (!soundOnRef.current) return;
    initAudio();
    
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      const now = ctx.currentTime;

      if (type === 'click') {
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(740, now + 0.07);
        gain.gain.setValueAtTime(0.03, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (type === 'hover') {
        osc.frequency.setValueAtTime(680, now);
        osc.frequency.exponentialRampToValueAtTime(860, now + 0.045);
        gain.gain.setValueAtTime(0.012, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
        osc.start(now);
        osc.stop(now + 0.055);
      } else if (type === 'coin') {
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(820, now + 0.12);
        osc.frequency.exponentialRampToValueAtTime(1040, now + 0.28);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.032, now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
        osc.start(now);
        osc.stop(now + 0.32);
      } else if (type === 'boss') {
        osc.frequency.setValueAtTime(196, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.24);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
        osc.start(now);
        osc.stop(now + 0.26);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <SoundContext.Provider value={{ isSoundOn, toggleSound, playSound }}>
      {children}
    </SoundContext.Provider>
  );
}

export const useSound = () => {
  const context = useContext(SoundContext);
  if (context === undefined) throw new Error("useSound must be used within a SoundProvider");
  return context;
};