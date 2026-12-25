import { useEffect } from "react";
import { motion, type Variants } from "motion/react";
import {
  MONTHS_DATA,
  kindCounts,
  totalTitles,
  type ContentKind,
  type MonthProps,
} from "../data";
import { SparklineIcon } from "./Icons";

type MonthKey = MonthProps["month"];

const CATEGORY_COLORS: Record<ContentKind, { line: string; bg: string }> = {
  comics: { line: "#F5B041", bg: "#FAD7A0" },
  tv_shows: { line: "#52BE80", bg: "#ABEBC6" },
  games: { line: "#EC7063", bg: "#F5B7B1" },
  movies: { line: "#5DADE2", bg: "#AED6F1" },
  books: { line: "#63ec70", bg: "#B1F5B7" },
  audiobooks: { line: "#E3F500", bg: "#F1FA7F" },
  drop: { line: "#999999", bg: "#CCCCCC" },
};

const PIE_SIZE = 144;
const PIE_RADIUS = 58;
const PIE_CENTER = PIE_SIZE / 2;
const PIE_CIRCUMFERENCE = 2 * Math.PI * PIE_RADIUS;
const PIE_THICKNESS = 26;

interface DetailScreenProps {
  month: MonthKey;
  onBack: () => void;
  animatePie?: boolean;
  openKind: ContentKind | null;
  onOpenKind: (kind: ContentKind | null) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.28 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 22, scale: 0.94 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, ease: EASE },
  },
};

const metric: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

export function DetailScreen({
  month,
  onBack,
  animatePie = true,
  onOpenKind,
}: DetailScreenProps) {
  const stats =
    MONTHS_DATA.find((item) => item.month === month) ?? MONTHS_DATA[0];
  const counts = kindCounts(stats);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onBack();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onBack]);

  return (
    <motion.section
      className="relative z-10 flex h-full w-full select-none flex-col overflow-hidden overscroll-none bg-[#8a6fd6] bg-gradient-to-t from-[#8a6fd6]/90 to-transparent"
      variants={list}
      initial="hidden"
      animate="show"
    >
      <motion.header
        className="relative z-10 flex items-center justify-between px-8 pt-7 text-[13px] font-light text-white/55 lg:px-16 lg:pt-10 lg:text-[16px]"
        variants={rise}
      >
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="tracking-wide transition-colors hover:text-white"
        >
          Статистика
        </button>
        <span className="font-normal tracking-wide text-white">
          Детализация
        </span>
        <span aria-hidden="true" className="w-[88px]" />
      </motion.header>

      <div className="relative z-10 flex flex-col items-center px-8 pb-4 pt-4 lg:px-16 lg:pb-8 lg:pt-8">
        <motion.div
          className="flex w-full items-center justify-center gap-4"
          variants={rise}
        >
          <CategoryPie
            counts={counts}
            total={totalTitles(stats)}
            animate={animatePie}
          />
        </motion.div>

        <motion.div
          className="mt-3 grid w-full grid-cols-3 gap-x-2 gap-y-2 lg:mt-8 lg:max-w-[720px] lg:gap-x-8 lg:gap-y-6"
          variants={metric}
        >
          {counts
            .filter((item) => item.count > 0)
            .map((item, itemIndex) => (
              <StatMetric
                key={item.kind}
                value={item.count}
                label={item.label}
                direction={itemIndex % 2 === 0 ? "down" : "up"}
                lineColor={CATEGORY_COLORS[item.kind].bg}
                dotColor={CATEGORY_COLORS[item.kind].line}
                onClick={() => onOpenKind(item.kind)}
              />
            ))}
        </motion.div>
      </div>
    </motion.section>
  );
}

function CategoryPie({
  counts,
  total,
  animate,
}: {
  counts: { kind: ContentKind; label: string; count: number }[];
  total: number;
  animate?: boolean;
}) {
  const slices = counts.filter((item) => item.count > 0);
  const segments = slices.map((item, index) => {
    const length = (item.count / total) * PIE_CIRCUMFERENCE;
    const start = slices
      .slice(0, index)
      .reduce((sum, prev) => sum + (prev.count / total) * PIE_CIRCUMFERENCE, 0);
    return { kind: item.kind, length, start };
  });
  const drawClass = animate ? "pie-draw" : undefined;

  return (
    <div className="relative shrink-0">
      <svg
        viewBox={`0 0 ${PIE_SIZE} ${PIE_SIZE}`}
        className="h-[144px] w-[144px] lg:h-[300px] lg:w-[300px]"
        aria-hidden="true"
      >
        <circle
          cx={PIE_CENTER}
          cy={PIE_CENTER}
          r={PIE_RADIUS}
          fill="none"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth={PIE_THICKNESS}
        />
        {total > 0 &&
          segments.map((segment, index) => (
            <circle
              key={`${segment.kind}-ring`}
              className={drawClass}
              cx={PIE_CENTER}
              cy={PIE_CENTER}
              r={PIE_RADIUS}
              fill="none"
              stroke={CATEGORY_COLORS[segment.kind].line}
              strokeWidth={PIE_THICKNESS}
              pathLength={PIE_CIRCUMFERENCE}
              strokeDasharray={`${segment.length} ${PIE_CIRCUMFERENCE - segment.length}`}
              strokeDashoffset={animate ? undefined : -segment.start}
              transform={`rotate(-90 ${PIE_CENTER} ${PIE_CENTER})`}
              style={
                {
                  "--pie-delay": `${0.15 + index * 0.07}s`,
                  "--pie-from": `${-segment.start + segment.length}`,
                  "--pie-to": `${-segment.start}`,
                } as React.CSSProperties
              }
            />
          ))}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="text-[36px] font-bold leading-none tracking-tight text-white lg:text-[72px]">
          {total}
        </span>
      </div>
    </div>
  );
}

function StatMetric({
  value,
  label,
  direction,
  lineColor,
  dotColor,
  onClick,
}: {
  value: number | string;
  label: string;
  direction: "down" | "up";
  lineColor?: string;
  dotColor?: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center rounded-[10px] py-1 transition-colors active:bg-white/10 lg:hover:bg-white/10"
    >
      <SparklineIcon
        direction={direction}
        lineColor={lineColor}
        dotColor={dotColor}
      />
      <div className="mt-1 text-[18px] font-normal text-white lg:mt-2 lg:text-[28px]">
        {value}
      </div>
      <div className="text-[11px] font-light text-white/70 lg:text-[15px]">
        {label}
      </div>
    </button>
  );
}
