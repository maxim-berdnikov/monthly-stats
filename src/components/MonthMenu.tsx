import { MONTHS_DATA, type MonthProps } from '../data';

type MonthKey = MonthProps['month'];

interface MonthMenuProps {
  menuOpen: boolean;
  onToggle: () => void;
  onSelect: (key: MonthKey) => void;
  active: MonthKey;
}

export function MonthMenu({ menuOpen, onToggle, onSelect, active }: MonthMenuProps) {
  return (
    <div data-month-menu data-wheel-ignore className="relative">
      <button
        type="button"
        aria-label="Все месяцы"
        aria-expanded={menuOpen}
        onClick={onToggle}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink-soft shadow-[0_2px_8px_rgba(59,57,112,0.2)] transition-colors hover:text-ink lg:h-11 lg:w-11"
      >
        <svg viewBox="0 0 18 18" className="h-[18px] w-[18px] lg:h-[22px] lg:w-[22px]" aria-hidden="true">
          <path
            d="M2 4.5h14M2 9h14M2 13.5h14"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <div
        className={`absolute bottom-12 right-0 max-h-[300px] w-[150px] overflow-y-auto rounded-[12px] border border-[#e6e6f0] bg-white p-2 shadow-[0_14px_30px_-10px_rgba(59,57,112,0.35)] transition-all duration-200 ${
          menuOpen
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-2 opacity-0'
        }`}
        aria-hidden={!menuOpen}
      >
        {MONTHS_DATA.map((item) => (
          <button
            key={item.month}
            type="button"
            onClick={() => onSelect(item.month)}
            className={`block w-full rounded-lg px-3 py-1.5 text-left text-[13px] tracking-wide transition-colors ${
              item.month === active
                ? 'bg-[#f1ecfb] font-normal text-ink'
                : 'font-light text-ink-soft hover:bg-[#f6f4fb] hover:text-ink'
            }`}
          >
            {item.month}
          </button>
        ))}
      </div>
    </div>
  );
}
