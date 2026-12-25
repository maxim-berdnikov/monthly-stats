import { useCallback, useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { ContentScreen } from "./components/ContentScreen";
import { DetailScreen } from "./components/DetailScreen";
import { MonthMenu } from "./components/MonthMenu";
import { StatCard } from "./components/StatCard";
import {
  MONTHS_DATA,
  kindCounts,
  type ContentKind,
  type MonthProps,
} from "./data";

type MonthKey = MonthProps["month"];

export default function App() {
  const [active, setActive] = useState<MonthKey>(MONTHS_DATA[0].month);
  const [detailMonth, setDetailMonth] = useState<MonthKey | null>(null);
  const [detailKind, setDetailKind] = useState<ContentKind | null>(null);
  const [openSeq, setOpenSeq] = useState(0);
  const [progress, setProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const progressMV = useMotionValue(0);
  const smooth = useSpring(progressMV, {
    stiffness: 160,
    damping: 24,
    mass: 0.7,
  });
  const statY = useTransform(smooth, (v) => `${-v * 100}%`);
  const detailY = useTransform(smooth, (v) => `calc(${(1 - v) * 100}% - 1px)`);
  const contentY = useTransform(smooth, (v) => `calc(${(2 - v) * 100}% + 1px)`);
  const controls = useRef<ReturnType<typeof animate> | null>(null);
  const detailMonthRef = useRef<MonthKey | null>(null);
  const detailKindRef = useRef<ContentKind | null>(null);

  useEffect(
    () => () => {
      controls.current?.stop();
    },
    [],
  );

  useEffect(() => {
    (window as unknown as { __dbg?: unknown }).__dbg = {
      detailKindRef,
      detailMonthRef,
      progressMV,
    };
  }, [progressMV]);

  const stopAnim = useCallback(() => {
    controls.current?.stop();
    controls.current = null;
  }, []);

  const animateProgress = useCallback(
    (to: number, onDone?: () => void) => {
      stopAnim();
      controls.current = animate(progressMV, to, {
        type: "spring",
        stiffness: 200,
        damping: 26,
        mass: 0.8,
        onUpdate: (v) => {
          const clamped = Math.min(2, Math.max(0, v));
          progressMV.set(clamped);
          setProgress(clamped);
        },
        onComplete: () => {
          controls.current = null;
          onDone?.();
        },
      });
    },
    [progressMV, stopAnim],
  );

  useEffect(() => {
    const unsubscribe = progressMV.on("change", (v) => {
      setProgress(Math.min(2, Math.max(0, v)));
    });
    return unsubscribe;
  }, [progressMV]);

  const closeDetail = useCallback(() => {
    animateProgress(0, () => {
      setDetailMonth(null);
      setDetailKind(null);
    });
  }, [animateProgress]);

  const openDetail = useCallback(() => {
    setDetailMonth(active);
    setOpenSeq((seq) => seq + 1);
    animateProgress(1);
  }, [active, animateProgress]);

  const closeContent = useCallback(() => {
    animateProgress(1, () => setDetailKind(null));
  }, [animateProgress]);

  const openKind = useCallback(
    (kind: ContentKind | null) => {
      if (kind === null) {
        if (detailKindRef.current === null) return;
        animateProgress(1, () => setDetailKind(null));
        return;
      }
      if (detailKindRef.current === kind) return;
      setDetailKind(kind);
      animateProgress(2);
    },
    [animateProgress],
  );

  const handleMenuSelect = useCallback(
    (key: MonthKey) => {
      setMenuOpen(false);
      setDetailKind(null);
      setActive(key);
      if (progressMV.get() > 0.2) setDetailMonth(key);
    },
    [progressMV],
  );

  const showDetailCard = progress > 0.5;

  useEffect(() => {
    detailMonthRef.current = detailMonth;
  }, [detailMonth]);

  useEffect(() => {
    detailKindRef.current = detailKind;
  }, [detailKind]);

  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey) return;
      if (
        event.target instanceof Element &&
        event.target.closest("[data-wheel-ignore], .no-scrollbar")
      )
        return;
      const delta = event.deltaY;
      if (delta === 0) return;

      event.preventDefault();

      if (detailKindRef.current) return;

      if (detailMonthRef.current !== null) {
        if (delta > 0) return;
        closeDetail();
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [closeDetail]);

  const showContentCard = progress > 1.45;
  const stats = detailMonth
    ? (MONTHS_DATA.find((item) => item.month === detailMonth) ?? MONTHS_DATA[0])
    : MONTHS_DATA[0];
  const contentLabel = detailKind
    ? (kindCounts(stats).find((item) => item.kind === detailKind)?.label ?? "")
    : "";

  return (
    <main className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden">
      <div className="relative z-10 w-full">
        <div className="relative min-h-dvh w-full overflow-hidden bg-[#8a6fd6]">
          <motion.div
            className="absolute inset-x-0 top-0 z-10 h-full will-change-transform"
            style={{ y: statY }}
            aria-hidden={showDetailCard}
          >
            <div
              className={
                showDetailCard ? "pointer-events-none h-full" : "h-full"
              }
            >
              <StatCard
                active={active}
                onSelect={setActive}
                progress={progress}
                onOpenDetail={openDetail}
              />
            </div>
          </motion.div>

          <motion.div
            className="absolute inset-x-0 top-0 z-20 h-full will-change-transform"
            style={{
              y: detailY,
              visibility: detailMonth ? "visible" : "hidden",
            }}
            aria-hidden={!showDetailCard || showContentCard}
          >
            {detailMonth && (
              <div
                className={
                  showDetailCard && !showContentCard
                    ? "h-full"
                    : "pointer-events-none h-full"
                }
              >
                <DetailScreen
                  key={`${openSeq}-${detailMonth}`}
                  month={detailMonth}
                  onBack={closeDetail}
                  animatePie={progress > 0.55}
                  openKind={detailKind}
                  onOpenKind={openKind}
                />
              </div>
            )}
          </motion.div>

          {detailMonth && detailKind && (
            <motion.div
              className="absolute inset-x-0 top-0 z-30 h-full will-change-transform"
              style={{ y: contentY }}
              aria-hidden={!showContentCard}
            >
              <div
                className={
                  showContentCard ? "h-full" : "pointer-events-none h-full"
                }
              >
                <ContentScreen
                  key={`${detailMonth}-${detailKind}`}
                  month={detailMonth}
                  kind={detailKind}
                  label={contentLabel}
                  onBack={closeContent}
                />
              </div>
            </motion.div>
          )}

          <div className="absolute bottom-4 right-4 z-40 lg:bottom-8 lg:right-8">
            <MonthMenu
              menuOpen={menuOpen}
              onToggle={() => setMenuOpen((open) => !open)}
              onSelect={handleMenuSelect}
              active={active}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
