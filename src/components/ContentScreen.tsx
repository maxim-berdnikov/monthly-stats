import { useEffect } from 'react';
import { MONTHS_DATA, kindTitles, type ContentKind, type MonthProps } from '../data';

type MonthKey = MonthProps['month'];

interface ContentScreenProps {
  month: MonthKey;
  kind: ContentKind;
  label: string;
  onBack: () => void;
}

export function ContentScreen({ month, kind, label, onBack }: ContentScreenProps) {
  const stats = MONTHS_DATA.find((item) => item.month === month) ?? MONTHS_DATA[0];
  const titles = kindTitles(stats, kind);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onBack();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack]);

  return (
    <section className="relative z-10 flex h-full w-full flex-col overflow-hidden bg-[#8a6fd6]">
      <header className="relative z-10 flex shrink-0 items-center justify-between px-8 pt-7 text-[13px] font-light text-white/55 lg:px-16 lg:pt-10 lg:text-[16px]">
        <span aria-hidden="true" className="w-[44px]" />
        <span className="font-normal tracking-wide text-white">{label}</span>
        <span className="tracking-wide">{month}</span>
      </header>

      <div className="no-scrollbar relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-none px-8 pb-6 pt-6 lg:px-16 lg:pb-8 lg:pt-10">
        <ul className="mx-auto flex w-full max-w-[720px] flex-col gap-2 lg:gap-3">
          {titles.map((title) => (
            <li
              key={title}
              className="rounded-[10px] bg-white/12 px-4 py-3 text-[15px] font-light leading-snug text-white lg:px-6 lg:py-4 lg:text-[19px]"
            >
              {title}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative z-20 flex shrink-0 justify-center mt-2 pb-4 lg:pb-10">
        <button
          type="button"
          onClick={onBack}
          className="rounded-full bg-white/15 px-6 py-2 text-[13px] font-normal tracking-wide text-white backdrop-blur-sm transition-colors hover:bg-white/25 lg:px-8 lg:py-3 lg:text-[16px]"
        >
          Назад
        </button>
      </div>
    </section>
  );
}
