import { useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { BuildingSummary } from '../types/solar';
import { formatPayback, roiBadgeStyle } from '../utils/format';

interface BuildingCarouselBarProps {
  buildings: BuildingSummary[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
}

export default function BuildingCarouselBar({
  buildings,
  activeIndex,
  onSelectIndex,
}: BuildingCarouselBarProps) {
  const total = buildings.length;
  const current = buildings[activeIndex];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'ArrowLeft' && total > 1) {
        e.preventDefault();
        onSelectIndex((activeIndex - 1 + total) % total);
      } else if (e.key === 'ArrowRight' && total > 1) {
        e.preventDefault();
        onSelectIndex((activeIndex + 1) % total);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, total, onSelectIndex]);

  if (!current || total === 0) return null;

  const badge = roiBadgeStyle(current.roi_tier);

  return (
    <div className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-[#C7BBAE] bg-[#FAF8F5]/95 px-2.5 py-1.5 shadow-[0_6px_24px_rgba(31,27,24,0.14)] backdrop-blur-md">
      <button
        type="button"
        onClick={() => onSelectIndex((activeIndex - 1 + total) % total)}
        disabled={total <= 1}
        className="flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-[#1F1B18] transition-colors hover:bg-[#ECE6DC] disabled:opacity-40"
        title="Previous building (Left Arrow)"
      >
        <ChevronLeft className="h-4 w-4" />
        Prev
      </button>

      <div className="flex shrink-0 items-center gap-2 border-x border-[#DDD4C7] px-3 text-xs tabular-nums">
        <span className="font-semibold text-[#1F1B18]">
          Building {activeIndex + 1} of {total}
        </span>
        <span className="text-[#8A7F73]">·</span>
        <span className="font-medium text-[#5C5248]">{current.id}</span>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge.bg} ${badge.text}`}>
          {formatPayback(current.financials.payback_years)}
        </span>
      </div>

      <button
        type="button"
        onClick={() => onSelectIndex((activeIndex + 1) % total)}
        disabled={total <= 1}
        className="flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-[#1F1B18] transition-colors hover:bg-[#ECE6DC] disabled:opacity-40"
        title="Next building (Right Arrow)"
      >
        Next
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
