import { useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';

export function PinIcon({
  spin = 0,
  dir = 0,
  onActivate,
}: {
  spin?: number;
  dir?: number;
  onActivate?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onActivate}
      aria-label="Открыть детализацию"
      className="animate-pin-pulse relative inline-flex items-center justify-center rounded-full focus:outline-none"
    >
      <span
        className="animate-pin-ring pointer-events-none absolute inset-0 rounded-full border-2 border-purple/40"
        aria-hidden="true"
      />
      <svg
        key={`${spin}-${dir}`}
        viewBox="0 0 120 140"
        className="animate-pin-wobble relative h-[132px] w-[112px] origin-[60px_54px] drop-shadow-[0_10px_16px_rgba(111,91,181,0.25)] lg:h-[200px] lg:w-[170px]"
        style={{ '--pin-dir': dir || 1 } as React.CSSProperties}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="pinGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6f5bb5" />
            <stop offset="100%" stopColor="#8a6fd6" />
          </linearGradient>
        </defs>
        <path
          fill="url(#pinGrad)"
          d="M60 4C32.4 4 10 26.4 10 54c0 33 38 74 50 82 12-8 50-49 50-82C110 26.4 87.6 4 60 4Z"
        />
        <circle cx="60" cy="52" r="21" fill="#f4f4f8" />
      </svg>
    </button>
  );
}

export function TripsRing() {
  return (
    <svg viewBox="0 0 200 200" className="h-[150px] w-[150px]" aria-hidden="true">
      <circle
        cx="100"
        cy="100"
        r="52"
        fill="none"
        stroke="#f4f4f8"
        strokeWidth="26"
        strokeDasharray="245 82"
        strokeDashoffset="42"
        className="animate-ring-draw origin-center"
      />
      <g className="animate-wedge-in origin-[100px_100px]">
        <path
          d="M100 100 L100 48 A52 52 0 0 0 48 100 Z"
          fill="#4bb8e8"
          transform="rotate(-135 100 100)"
        />
      </g>
    </svg>
  );
}

const SPARKLINE_PATH = {
  down: 'M4 2 C 22 2, 26 24, 44 28 C 60 32, 74 24, 92 6',
  up: 'M4 28 C 22 28, 26 6, 44 4 C 60 2, 74 6, 92 26',
};

export function SparklineIcon({
  direction,
  lineColor = '#cfd0da',
  dotColor = '#6f5bb5',
}: {
  direction: 'down' | 'up';
  lineColor?: string;
  dotColor?: string;
}) {
  const path = SPARKLINE_PATH[direction];

  return (
    <svg viewBox="0 0 96 34" className="h-[34px] w-[96px] overflow-hidden" aria-hidden="true">
      <path
        d={path}
        fill="none"
        stroke={lineColor}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle r="4" fill={dotColor} cx="44" cy={direction === 'down' ? 28 : 4} />
    </svg>
  );
}

const WAVE_PATH_D = [
  'M0 100 C 100 60, 190 120, 280 110 C 370 100, 420 40, 560 70 L560 220 L0 220 Z',
  'M0 70 C 100 120, 190 60, 280 60 C 370 60, 420 110, 560 100 L560 220 L0 220 Z',
  'M0 110 C 100 90, 190 40, 280 70 C 370 100, 420 90, 560 50 L560 220 L0 220 Z',
];

const WAVE_PATH_E = [
  'M0 120 C 110 90, 200 40, 300 70 C 390 96, 460 120, 560 96 L560 220 L0 220 Z',
  'M0 90 C 110 130, 200 110, 300 110 C 390 110, 460 80, 560 80 L560 220 L0 220 Z',
  'M0 100 C 110 60, 200 100, 300 90 C 390 80, 460 130, 560 120 L560 220 L0 220 Z',
];

function WaveLayer({
  paths,
  fill,
  duration,
  delay = 0,
  className = '',
  opacity = 1,
}: {
  paths: string[];
  fill: string;
  duration: number;
  delay?: number;
  className?: string;
  opacity?: number;
}) {
  return (
    <motion.path
      d={paths[0]}
      fill={fill}
      opacity={opacity}
      className={className}
      animate={{ d: paths }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        repeatType: 'mirror',
        ease: 'easeInOut',
      }}
    />
  );
}

function crest(amp: number, lift: number): string {
  const y = (base: number) => (base - lift + (base - 70) * amp).toFixed(1);
  return (
    `M0 ${y(90)} C 160 ${y(20)}, 300 ${y(60)}, 460 ${y(110)} ` +
    `C 640 ${y(166)}, 760 ${y(60)}, 940 ${y(60)} ` +
    `C 1120 ${y(60)}, 1180 ${y(150)}, 1340 ${y(140)} ` +
    `C 1470 ${y(132)}, 1550 ${y(80)}, 1600 ${y(60)} L1600 420 L0 420 Z`
  );
}

function deep(amp: number, lift: number): string {
  const y = (base: number) => (base + lift + (70 - base) * amp).toFixed(1);
  return (
    `M0 ${y(150)} C 170 ${y(100)}, 340 ${y(240)}, 540 ${y(200)} ` +
    `C 740 ${y(160)}, 850 ${y(90)}, 1040 ${y(120)} ` +
    `C 1220 ${y(146)}, 1370 ${y(120)}, 1600 ${y(40)} L1600 420 L0 420 Z`
  );
}

export function WaveBase({ className = '', progress = 0 }: { className?: string; progress?: number }) {
  const source = useMotionValue(progress);
  const spring = useSpring(source, { stiffness: 120, damping: 24, mass: 0.6 });
  const lift = useTransform(spring, (v) => `translateY(${-v * 60}px)`);
  const back = useTransform(spring, (v) => `translateY(${-v * 110}px) scale(${1 + v * 0.06})`);

  useEffect(() => {
    source.set(progress);
  }, [progress, source]);

  const ampA = Math.min(1.6, progress * 1.8);
  const ampB = Math.min(1.4, progress * 1.5);

  return (
    <div className={`pointer-events-none overflow-hidden ${className}`} aria-hidden="true">
      <motion.div
        className="relative h-full w-full origin-bottom will-change-transform"
        style={{ transform: back }}
      >
        <svg
          viewBox="0 0 1600 420"
          preserveAspectRatio="none"
          className="absolute -inset-x-16 inset-y-0 h-full w-[calc(100%+128px)] origin-bottom"
        >
          <motion.path
            d={deep(ampB, progress * 90)}
            fill="#6f5bb5"
            transition={{ type: 'spring', stiffness: 140, damping: 22, mass: 0.6 }}
          />
        </svg>
      </motion.div>
      <motion.svg
        viewBox="0 0 1600 420"
        preserveAspectRatio="none"
        className="absolute -inset-x-16 inset-y-0 h-full w-[calc(100%+128px)] origin-bottom"
        style={{ transform: lift }}
      >
        <motion.path
          d={crest(ampA, progress * 70)}
          fill="#4bb8e8"
          transition={{ type: 'spring', stiffness: 160, damping: 24, mass: 0.6 }}
        />
      </motion.svg>
    </div>
  );
}

export function CardWaves({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none overflow-hidden ${className}`} aria-hidden="true">
      <div className="relative h-full w-full">
        <svg
          viewBox="0 0 560 140"
          preserveAspectRatio="none"
          className="absolute -inset-x-8 bottom-0 h-full w-[calc(100%+64px)] origin-bottom lg:inset-x-0 lg:w-full"
        >
          <WaveLayer paths={WAVE_PATH_D} fill="#4bb8e8" duration={8.2} />
        </svg>
        <svg
          viewBox="0 0 560 140"
          preserveAspectRatio="none"
          className="absolute -inset-x-8 bottom-0 h-full w-[calc(100%+64px)] origin-bottom lg:inset-x-0 lg:w-full"
        >
          <WaveLayer paths={WAVE_PATH_E} fill="#8a6fd6" duration={6.8} delay={0.4} />
        </svg>
      </div>
    </div>
  );
}
