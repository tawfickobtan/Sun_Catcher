import {
  CircleDashed,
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
  return (
    <div className="absolute top-4 left-4 z-30 flex flex-wrap items-center gap-2 rounded-2xl border border-[#DDD4C7] bg-[#FAF8F5]/94 p-1.5 shadow-[0_4px_16px_rgba(31,27,24,0.08)] backdrop-blur-md">
      {/* Selection Tools */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onSelectDrawTool(drawTool === 'circle' ? 'none' : 'circle')}
          className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            drawTool === 'circle'
              ? 'bg-[#1F6E52] text-white'
              : 'text-[#1F1B18] hover:bg-[#ECE6DC]'
          }`}
          title="Click and drag to draw a circular district selection"
        >
          <CircleDashed className="h-3.5 w-3.5" />
          Circle
        </button>

        <button
          type="button"
          onClick={() => onSelectDrawTool(drawTool === 'lasso' ? 'none' : 'lasso')}
          className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            drawTool === 'lasso'
              ? 'bg-[#1F6E52] text-white'
              : 'text-[#1F1B18] hover:bg-[#ECE6DC]'
          }`}
          title="Click and drag to trace a street or irregular compound"
        >
          <Lasso className="h-3.5 w-3.5" />
          Lasso
        </button>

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
