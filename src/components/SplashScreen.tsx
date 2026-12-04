import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';

interface SplashScreenProps {
  onDone: () => void;
}

const SPLASH_DURATION_MS = 1650;
const REDUCED_MOTION_DURATION_MS = 750;

export function SplashScreen({ onDone }: SplashScreenProps) {
  const finishedRef = useRef(false);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const durationMs = prefersReducedMotion
    ? REDUCED_MOTION_DURATION_MS
    : SPLASH_DURATION_MS;

  const triggerDone = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onDone();
  };

  useEffect(() => {
    const timer = window.setTimeout(triggerDone, durationMs);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        triggerDone();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [durationMs]);

  return (
    <motion.div
      role="status"
      aria-label="Memuat Tahsin: Belajar Iqra Mandiri"
      onClick={triggerDone}
      initial={{ opacity: 1 }}
      exit={
        prefersReducedMotion
          ? { opacity: 0, transition: { duration: 0.2 } }
          : {
              opacity: 0,
              scale: 1.025,
              transition: { duration: 0.36, ease: [0.4, 0, 0.2, 1] },
            }
      }
      className="fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden select-none cursor-pointer bg-gradient-to-b from-[#0E7456] via-[#0A5A42] to-[#073E2E] text-white px-6 py-10"
    >
      {/* Subtle Mushaf Geometric Hairline Lattice */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 600"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] sm:w-[680px] sm:h-[680px] opacity-[0.09]"
      >
        <g fill="none" stroke="#F8F3E6" strokeWidth="1">
          <circle cx="300" cy="300" r="240" />
          <circle cx="300" cy="300" r="185" strokeDasharray="4 8" />
          <rect x="140" y="140" width="320" height="320" rx="8" />
          <rect
            x="140"
            y="140"
            width="320"
            height="320"
            rx="8"
            transform="rotate(45 300 300)"
          />
        </g>
      </svg>

      {/* Top Spacer for optical balance */}
      <div className="h-6" aria-hidden="true" />

      {/* Center Emblem & Brand Wordmark */}
      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Rub-el-Hizb Crest with Arabic Calligraphy */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.86 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center mb-6"
        >
          {/* Outer Rotating Octagram */}
          <motion.svg
            aria-hidden="true"
            viewBox="0 0 140 140"
            initial={prefersReducedMotion ? { rotate: 0 } : { rotate: -14 }}
            animate={{ rotate: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 w-full h-full drop-shadow-[0_12px_28px_rgba(4,28,21,0.35)]"
          >
            <defs>
              <linearGradient id="tahsinGoldStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F5D98B" />
                <stop offset="50%" stopColor="#D99B26" />
                <stop offset="100%" stopColor="#F3CE74" />
              </linearGradient>
              <linearGradient id="tahsinCrestFill" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#127D5E" />
                <stop offset="100%" stopColor="#084735" />
              </linearGradient>
            </defs>
            {/* Rub-el-Hizb dual rotated squares */}
            <rect
              x="24"
              y="24"
              width="92"
              height="92"
              rx="14"
              fill="url(#tahsinCrestFill)"
              stroke="url(#tahsinGoldStroke)"
              strokeWidth="2"
            />
            <rect
              x="24"
              y="24"
              width="92"
              height="92"
              rx="14"
              fill="url(#tahsinCrestFill)"
              stroke="url(#tahsinGoldStroke)"
              strokeWidth="2"
              transform="rotate(45 70 70)"
            />
            {/* Inner subtle ring */}
            <circle
              cx="70"
              cy="70"
              r="42"
              fill="#094E3A"
              fillOpacity="0.65"
              stroke="#F5D98B"
              strokeOpacity="0.45"
              strokeWidth="1"
            />
          </motion.svg>

          {/* Arabic Calligraphy Centerpiece */}
          <span
            lang="ar"
            dir="rtl"
            className="font-mushaf relative z-10 text-[34px] sm:text-[38px] text-[#FDF8EA] leading-none pt-1 drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]"
          >
            اقْرَأْ
          </span>
        </motion.div>

        {/* Wordmark */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.46, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center"
        >
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Tahsin
          </h1>

          {/* Refined Gold Ornament Rule */}
          <div className="my-2.5 flex items-center gap-2" aria-hidden="true">
            <span className="h-[1px] w-7 bg-gradient-to-r from-transparent to-[#E9BF66]/80" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#E9BF66]" />
            <span className="h-[1px] w-7 bg-gradient-to-l from-transparent to-[#E9BF66]/80" />
          </div>

          <p className="text-sm sm:text-base font-medium text-[#CFE8DE] tracking-wide">
            Belajar Iqra Mandiri · Jilid 1–6
          </p>
        </motion.div>
      </div>

      {/* Bottom Slim Progress Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.15 }}
        className="relative z-10 flex flex-col items-center gap-2.5 pb-2"
      >
        <div
          aria-hidden="true"
          className="w-32 sm:w-36 h-[3px] rounded-full bg-white/15 overflow-hidden"
        >
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: (durationMs - 180) / 1000,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#E9BF66] to-[#FBF0CE]"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
