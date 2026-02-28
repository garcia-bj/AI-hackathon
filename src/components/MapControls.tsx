import React from 'react';
import { Plus, Minus, Navigation, Layers } from 'lucide-react';

interface MapControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onRecenter: () => void;
  onToggleFilter: () => void;
}

export const MapControls = ({ onZoomIn, onZoomOut, onRecenter, onToggleFilter }: MapControlsProps) => (
  <div className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-[1000]">
    <div className="flex flex-col bg-card-bg/80 backdrop-blur-md rounded-xl md:rounded-2xl border border-white/10 overflow-hidden">
      <button onClick={onZoomIn} className="p-3 md:p-4 hover:bg-white/5 transition-colors border-b border-white/5"><Plus size={20} /></button>
      <button onClick={onZoomOut} className="p-3 md:p-4 hover:bg-white/5 transition-colors"><Minus size={20} /></button>
    </div>
    <button onClick={onRecenter} className="p-3 md:p-4 bg-card-bg/80 backdrop-blur-md rounded-xl md:rounded-2xl border border-white/10 text-white">
      <Navigation size={20} />
    </button>
    <button onClick={onToggleFilter} className="p-3 md:p-4 bg-card-bg/80 backdrop-blur-md rounded-xl md:rounded-2xl border border-white/10 text-white hover:bg-accent-green hover:text-black transition-all">
      <Layers size={20} />
    </button>
  </div>
);
