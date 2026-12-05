'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, ArrowRight } from 'lucide-react';

interface CinematicIntroProps {
  onEnter: () => void;
}

const HEX_CHARS = '0123456789abcdef';

export function CinematicIntro({ onEnter }: CinematicIntroProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(53982); // 14:59:42 simulated countdown

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 53999));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const fontSize = 13;
    const columnWidth = 24;
    let columns = Math.ceil(width / columnWidth);
    let drops = Array.from({ length: columns }, () => Math.random() * (height / fontSize));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      columns = Math.ceil(width / columnWidth);
      drops = Array.from({ length: columns }, () => Math.random() * (height / fontSize));
    };

    window.addEventListener('resize', handleResize);

    const drawFrame = () => {
      ctx.fillStyle = 'rgba(5, 7, 10, 0.22)';
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${fontSize}px ui-monospace, SFMono-Regular, monospace`;

      for (let i = 0; i < columns; i++) {
        const isBinaryCol = i % 3 === 0;
        const char = isBinaryCol
          ? Math.random() > 0.5
            ? '1'
            : '0'
          : HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)];

        const x = i * columnWidth;
        const y = drops[i] * fontSize;

        if (i % 11 === 0) {
          ctx.fillStyle = 'rgba(248, 81, 73, 0.32)';
        } else if (i % 5 === 0) {
          ctx.fillStyle = 'rgba(47, 129, 247, 0.24)';
        } else {
          ctx.fillStyle = 'rgba(139, 148, 158, 0.16)';
        }

        ctx.fillText(char, x, y);

        if (y > height && Math.random() > 0.96) {
          drops[i] = 0;
        }
        drops[i] += 0.55;
      }
    };

    // Paint initial static frame immediately
    ctx.fillStyle = '#05070A';
    ctx.fillRect(0, 0, width, height);
    for (let k = 0; k < 28; k++) drawFrame();

    let intervalId = 0;
    if (!prefersReduced) {
      intervalId = window.setInterval(drawFrame, 90);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 bg-[#05070A] flex flex-col items-center justify-center px-6 py-10 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="What If SHA-256 Breaks Simulation Opening"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none"
      />

      {/* Measured dark vignette scrim for crisp WCAG AA typography */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(5,7,10,0.68)_0%,rgba(5,7,10,0.92)_75%,#05070A_100%)]"
      />

      <div className="relative z-10 max-w-3xl w-full text-center space-y-8">
        {/* Fictional Scenario Disclaimer */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-xs font-mono tracking-wider text-[#8B949E]"
        >
          <span>INTERACTIVE CRYPTOGRAPHIC DOCUMENTARY</span>
          <span className="mx-2 text-white/20" aria-hidden="true">/</span>
          <span>FICTIONAL HYPOTHETICAL SCENARIO</span>
        </motion.div>

        {/* Progressive Documentary Lines */}
        <div className="space-y-2.5 text-base sm:text-lg text-[#C9D1D9] font-normal">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
          >
            Every password you have ever trusted.
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45 }}
          >
            Every transaction you have ever made.
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.75 }}
          >
            Every blockchain you have ever believed in.
          </motion.p>
        </div>

        {/* Main Title */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
          className="space-y-3 pt-2"
        >
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-[#F0F6FC] leading-[1.08]">
            WHAT IF SHA-256 BREAKS?
          </h1>
          <p className="text-lg sm:text-xl text-[#8B949E] font-medium">
            The Day Digital Trust Dies.
          </p>
        </motion.div>

        {/* Red Warning & Simulated Countdown */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 1.25 }}
          className="mx-auto max-w-xl border border-[#F85149]/35 bg-[#0C1017]/90 rounded-md p-5 space-y-4"
        >
          <div className="flex items-center justify-center gap-2 font-mono text-xs sm:text-sm font-semibold text-[#F85149] tracking-wide">
            <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>CRYPTOGRAPHIC INTEGRITY: COMPROMISED</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/[0.08] text-left">
            <div>
              <div className="text-[11px] font-mono text-[#7D8590]">
                SIMULATED DISASTER COUNTDOWN
              </div>
              <div
                data-testid="intro-countdown"
                className="mt-1 font-mono text-2xl font-semibold text-[#F0F6FC] tabular-nums"
              >
                T-{hours}:{minutes}:{seconds}
              </div>
            </div>
            <div className="text-xs text-[#9BA7B4] leading-relaxed">
              This countdown models a hypothetical cryptographic failure for educational exploration. SHA-256 has no known practical break in the real world today.
            </div>
          </div>
        </motion.div>

        {/* Primary Action Button */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 1.35 }}
          className="pt-2"
        >
          <button
            type="button"
            onClick={onEnter}
            className="inline-flex items-center gap-3 px-7 py-3.5 font-mono text-sm font-semibold tracking-wider text-[#F0F6FC] bg-[#2F81F7] hover:bg-[#388BFD] rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F81F7] cursor-pointer"
          >
            <span>[ ENTER THE SIMULATION ]</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
