import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  CircleDashed,
  Hand,
  Lasso,
  Map as MapIcon,
  Satellite,
  Sun,
  Trash2,
} from 'lucide-react';
import type { BasemapMode, DrawTool } from '../types/solar';

interface SelectionToolbarProps {
  drawTool: DrawTool;
  onSelectDrawTool: (tool: DrawTool) => void;
  hasSelection: boolean;
  onClearSelection: () => void;
  basemap: BasemapMode;
  onChangeBasemap: (mode: BasemapMode) => void;
  viewState: 'after' | 'before';
  onChangeViewState: (state: 'after' | 'before') => void;
}

const TOOL_OPTIONS: {
  id: DrawTool;
  label: string;
  hint: string;
  icon: typeof Hand;
}[] = [
  { id: 'none', label: 'Pan', hint: 'Navigate map & click buildings', icon: Hand },
  { id: 'circle', label: 'Circle', hint: 'Drag to select a radius', icon: CircleDashed },
  { id: 'lasso', label: 'Lasso', hint: 'Drag to trace a custom area', icon: Lasso },
];

export default function SelectionToolbar({
  drawTool,
  onSelectDrawTool,
  hasSelection,
  onClearSelection,
  basemap,
  onChangeBasemap,
  viewState,
  onChangeViewState,
}: SelectionToolbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const activeOption = TOOL_OPTIONS.find((t) => t.id === drawTool) ?? TOOL_OPTIONS[0];
  const ActiveIcon = activeOption.icon;
  const isDrawing = drawTool !== 'none';

  return (
    <div className="absolute top-4 left-4 z-30 flex flex-wrap items-center gap-2 rounded-2xl border border-[#DDD4C7] bg-[#FAF8F5]/94 p-1.5 shadow-[0_4px_16px_rgba(31,27,24,0.08)] backdrop-blur-md">
      {/* Mode / Selection Tool Dropdown (Pan, Circle, Lasso) */}
      <div className="relative flex items-center gap-1" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            isDrawing
              ? 'bg-[#1F6E52] text-white'
              : 'bg-[#ECE6DC] text-[#1F1B18] hover:bg-[#E3DACB]'
          }`}
          title="Switch between Pan, Circle, and Lasso tools"
        >
          <ActiveIcon className="h-3.5 w-3.5" />
          <span>{activeOption.label}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {menuOpen && (
          <div
            role="menu"
            className="absolute top-full left-0 z-40 mt-2 w-52 rounded-2xl border border-[#DDD4C7] bg-[#FAF8F5]/98 p-1.5 shadow-[0_10px_28px_rgba(31,27,24,0.14)] backdrop-blur-md"
          >
            {TOOL_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const selected = opt.id === drawTool;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    onSelectDrawTool(opt.id);
                    setMenuOpen(false);
                  }}
                  className={`flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                    selected
                      ? 'bg-[#DFECE6] text-[#1F6E52]'
                      : 'text-[#1F1B18] hover:bg-[#EFEAE2]'
                  }`}
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold">{opt.label}</div>
                    <div className="text-[11px] text-[#5C5248]">{opt.hint}</div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {hasSelection && (
          <button
            type="button"
            onClick={onClearSelection}
            className="flex items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-medium text-[#5C5248] hover:bg-[#EAE0DC] hover:text-[#1F1B18]"
            title="Clear selection"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>

      <div className="h-5 w-px bg-[#DDD4C7]" />

      {/* Basemap Switcher */}
      <div className="flex items-center rounded-xl bg-[#ECE6DC] p-0.5 text-xs font-medium">
        <button
          type="button"
          onClick={() => onChangeBasemap('street')}
          className={`flex items-center gap-1 rounded-lg px-2 py-1 transition-colors ${
            basemap === 'street'
              ? 'bg-[#FAF8F5] font-semibold text-[#1F1B18] shadow-xs'
              : 'text-[#5C5248] hover:text-[#1F1B18]'
          }`}
        >
          <MapIcon className="h-3.5 w-3.5" />
          Street
        </button>
        <button
          type="button"
          onClick={() => onChangeBasemap('satellite')}
          className={`flex items-center gap-1 rounded-lg px-2 py-1 transition-colors ${
            basemap === 'satellite'
              ? 'bg-[#FAF8F5] font-semibold text-[#1F1B18] shadow-xs'
              : 'text-[#5C5248] hover:text-[#1F1B18]'
          }`}
        >
          <Satellite className="h-3.5 w-3.5" />
          Satellite
        </button>
      </div>

      <div className="h-5 w-px bg-[#DDD4C7]" />

      {/* Global Before / After Toggle */}
      <div className="flex items-center rounded-xl bg-[#ECE6DC] p-0.5 text-xs font-medium">
        <button
          type="button"
          onClick={() => onChangeViewState('before')}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 transition-colors ${
            viewState === 'before'
              ? 'bg-[#FAF8F5] font-semibold text-[#1F1B18] shadow-xs'
              : 'text-[#5C5248] hover:text-[#1F1B18]'
          }`}
        >
          Before
        </button>
        <button
          type="button"
          onClick={() => onChangeViewState('after')}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 transition-colors ${
            viewState === 'after'
              ? 'bg-[#1F6E52] font-semibold text-white shadow-xs'
              : 'text-[#5C5248] hover:text-[#1F1B18]'
          }`}
        >
          <Sun className="h-3.5 w-3.5" />
          After · Solar
        </button>
      </div>
    </div>
  );
}
