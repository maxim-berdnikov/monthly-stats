import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { MONTHS_DATA, totalTitles, type MonthProps } from '../data';
import { CardWaves, PinIcon } from './Icons';

type MonthKey = MonthProps['month'];

interface StatCardProps {
  active: MonthKey;
  onSelect: (key: MonthKey) => void;
  progress: number;
  onOpenDetail: () => void;
}

const SWIPE_THRESHOLD = 60;
const CLICK_SLOP = 8;

type LayerStyle = React.CSSProperties;

export function StatCard({ active, onSelect, progress, onOpenDetail }: StatCardProps) {
  const index = Math.max(0, MONTHS_DATA.findIndex((month) => month.month === active));
  const [pinDir, setPinDir] = useState(0);

  const goTo = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= MONTHS_DATA.length) return;
      setPinDir(nextIndex > index ? 1 : -1);
      onSelect(MONTHS_DATA[nextIndex].month);
    },
    [onSelect, index],
  );

  const [dragOffset, setDragOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [trackWidth, setTrackWidth] = useState(430);
  const viewportRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<MonthKey, HTMLButtonElement | null>>>({});
  const [headerRect, setHeaderRect] = useState({
    tabLeft: 0,
    tabTop: 0,
    tabWidth: 0,
    tabHeight: 0,
  });
  const dragState = useRef({
    startX: 0,
    startY: 0,
    active: false,
    horizontal: false,
    offset: 0,
  });
  const suppressClick = useRef(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const observer = new ResizeObserver(() => {
      setTrackWidth(viewport.clientWidth);
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const measure = () => {
      const tab = tabRefs.current[active];
      if (!tab) return;
      const headerBox = header.getBoundingClientRect();
      const tabBox = tab.getBoundingClientRect();
      setHeaderRect({
        tabLeft: tabBox.left - headerBox.left,
        tabTop: tabBox.top - headerBox.top,
        tabWidth: tabBox.width,
        tabHeight: tabBox.height,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => observer.disconnect();
  }, [active]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    suppressClick.current = false;
    dragState.current = {
      startX: event.clientX,
      startY: event.clientY,
      active: true,
      horizontal: false,
      offset: 0,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const state = dragState.current;
    if (!state.active) return;

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;

    if (!state.horizontal) {
      if (Math.abs(dx) < CLICK_SLOP && Math.abs(dy) < CLICK_SLOP) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        state.active = false;
        return;
      }
      state.horizontal = true;
      suppressClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }

    const atStart = index === 0 && dx > 0;
    const atEnd = index === MONTHS_DATA.length - 1 && dx < 0;
    const offset = atStart || atEnd ? dx * 0.25 : dx;
    state.offset = offset;
    setDragOffset(offset);
  };

  const finishDrag = (event: ReactPointerEvent<HTMLElement>) => {
    const state = dragState.current;
    if (!state.active && !state.horizontal) return;
    state.active = false;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (!state.horizontal) return;

    const offset = state.offset;
    setDragging(false);
    setDragOffset(0);

    if (offset <= -SWIPE_THRESHOLD) goTo(index + 1);
    else if (offset >= SWIPE_THRESHOLD) goTo(index - 1);
  };

  const handleTabClick = (key: MonthKey) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    const nextIndex = MONTHS_DATA.findIndex((month) => month.month === key);
    if (nextIndex >= 0 && nextIndex !== index) {
      setPinDir(nextIndex > index ? 1 : -1);
    }
    onSelect(key);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') goTo(index + 1);
      else if (event.key === 'ArrowLeft') goTo(index - 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goTo, index]);

  const trackOffset = -index * trackWidth + dragOffset;

  const visibleMonths = MONTHS_DATA.slice(
    Math.max(0, Math.min(index - 1, MONTHS_DATA.length - 3)),
    Math.max(0, Math.min(index - 1, MONTHS_DATA.length - 3)) + 3,
  );

  const contentStyle: LayerStyle = {
    opacity: 1 - progress * 0.25,
  };

  const headerStyle: LayerStyle = {};
  const bodyStyle: LayerStyle = {};

  return (
    <section
      className="relative z-10 flex h-full w-full select-none flex-col overflow-hidden overscroll-none bg-transparent"
      data-scroll={progress.toFixed(3)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 bg-[#f4f4f8]"
        style={{ bottom: 0 }}
        aria-hidden="true"
      />

      <div style={{ ...headerStyle, ...contentStyle }}>
        <div className="relative">
          <div
            ref={headerRef}
            className="no-scrollbar relative flex items-center justify-center gap-8 px-8 pt-7 text-[13px] font-light lg:gap-10 lg:pt-10 lg:text-[15px]"
          >
            <div
              className="pointer-events-none absolute rounded-full bg-white shadow-[0_1px_3px_rgba(59,57,112,0.12)]"
              aria-hidden="true"
              style={{
                left: headerRect.tabLeft,
                top: headerRect.tabTop,
                width: headerRect.tabWidth,
                height: headerRect.tabHeight,
                transition:
                  'left 320ms cubic-bezier(0.22, 1, 0.36, 1), width 320ms cubic-bezier(0.22, 1, 0.36, 1), height 320ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
            {visibleMonths.map((month) => (
              <button
                key={month.month}
                ref={(node) => {
                  tabRefs.current[month.month] = node;
                }}
                type="button"
                onClick={() => handleTabClick(month.month)}
                className={`relative z-10 rounded-full px-4 py-1 tracking-wide transition-colors duration-200 ${
                  month.month === active
                    ? 'font-normal text-ink'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                {month.month}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        className="relative flex-1 overflow-hidden"
        style={contentStyle}
        ref={viewportRef}
      >
        <div
          className="flex h-full will-change-transform"
          style={{
            width: trackWidth * MONTHS_DATA.length,
            transform: `translate3d(${trackOffset}px, 0, 0)`,
            transition: dragging
              ? 'none'
              : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {MONTHS_DATA.map((month, monthIndex) => {
            const offset = monthIndex - index;
            return (
              <StatBody
                key={month.month}
                stats={month}
                width={trackWidth}
                active={offset === 0}
                slideOffset={offset}
                bodyStyle={bodyStyle}
                pin={
                  offset === 0 ? (
                    <PinIcon spin={index} dir={pinDir} onActivate={onOpenDetail} />
                  ) : null
                }
              />
            );
          })}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[112px] overflow-hidden lg:h-[180px]">
        <CardWaves className="h-full w-full" />
      </div>
    </section>
  );
}

interface StatBodyProps {
  stats: MonthProps;
  width: number;
  active: boolean;
  slideOffset: number;
  bodyStyle: LayerStyle;
  pin: React.ReactNode;
}

function StatBody({ stats, width, active, slideOffset, bodyStyle, pin }: StatBodyProps) {
  return (
    <div
      className="relative flex h-full shrink-0 flex-col items-center px-8 pb-12 pt-10 lg:pb-16 lg:pt-14"
      style={{
        width,
        opacity: active ? 1 : 0.35,
        transition: 'opacity 320ms ease, transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
        transform: `translateX(${slideOffset * -18}px) scale(${active ? 1 : 0.94})`,
      }}
      aria-hidden={!active}
    >
      <div
        style={{ width, ...bodyStyle }}
        className="relative flex flex-1 flex-col items-center pb-[16vh] pt-[4vh] lg:pb-[180px]"
      >
        <div className="flex w-full flex-1 items-center justify-center">{pin}</div>

        <div className="shrink-0 text-center">
          <div className="text-[96px] font-bold leading-none tracking-tight text-ink lg:text-[120px]">
            {totalTitles(stats)}
          </div>
          <div className="mt-2 text-[24px] font-light text-ink-soft lg:mt-4 lg:text-[30px]">
            Всего произведений
          </div>
        </div>
      </div>
    </div>
  );
}
