import React from 'react';
import { Layers, Eye, EyeOff, SlidersHorizontal } from 'lucide-react';

export interface MapLayerState {
  flood: boolean;
  landslide: boolean;
  seismic: boolean;
  cyclone: boolean;
  popDensity: boolean;
  infrastructure: boolean;
  habitations: boolean;
  sites: boolean;
  opacity: number; // 0.1 to 1.0
}

interface LayerControlProps {
  layers: MapLayerState;
  onLayerChange: (layers: MapLayerState) => void;
}

export const LayerControl: React.FC<LayerControlProps> = ({ layers, onLayerChange }) => {
  const toggle = (key: keyof MapLayerState) => {
    if (key === 'opacity') return;
    onLayerChange({ ...layers, [key]: !layers[key] });
  };

  return (
    <div className="absolute top-4 right-4 z-20 w-72 bg-slate-900/95 border border-slate-800 rounded-xl shadow-2xl backdrop-blur-md p-4 space-y-4 text-xs">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center space-x-2 text-slate-200 font-semibold">
          <Layers className="w-4 h-4 text-brand-400" />
          <span>GIS Layers & Risk Overlays</span>
        </div>
        <span className="text-[10px] text-slate-400">MapLibre GL</span>
      </div>

      {/* Layer Toggles */}
      <div className="space-y-2">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hazard Layers</div>
        
        <button
          onClick={() => toggle('flood')}
          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg border transition ${
            layers.flood ? 'bg-sky-500/15 border-sky-500/40 text-sky-300' : 'bg-slate-800/40 border-slate-800 text-slate-400'
          }`}
        >
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500 shadow-sm shadow-sky-500" />
            <span>Flood Risk Zonation (CWC)</span>
          </div>
          {layers.flood ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-slate-600" />}
        </button>

        <button
          onClick={() => toggle('landslide')}
          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg border transition ${
            layers.landslide ? 'bg-amber-500/15 border-amber-500/40 text-amber-300' : 'bg-slate-800/40 border-slate-800 text-slate-400'
          }`}
        >
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm shadow-amber-500" />
            <span>Landslide Susceptibility (GSI)</span>
          </div>
          {layers.landslide ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-slate-600" />}
        </button>

        <button
          onClick={() => toggle('seismic')}
          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg border transition ${
            layers.seismic ? 'bg-purple-500/15 border-purple-500/40 text-purple-300' : 'bg-slate-800/40 border-slate-800 text-slate-400'
          }`}
        >
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500 shadow-sm shadow-purple-500" />
            <span>Seismic Belt Overlay (Zone V)</span>
          </div>
          {layers.seismic ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-slate-600" />}
        </button>
      </div>

      <div className="space-y-2">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Features & Locations</div>
        
        <button
          onClick={() => toggle('habitations')}
          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg border transition ${
            layers.habitations ? 'bg-rose-500/15 border-rose-500/40 text-rose-300' : 'bg-slate-800/40 border-slate-800 text-slate-400'
          }`}
        >
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-rose-500/30" />
            <span>Vulnerable Habitations (P1-P4)</span>
          </div>
          {layers.habitations ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-slate-600" />}
        </button>

        <button
          onClick={() => toggle('sites')}
          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg border transition ${
            layers.sites ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' : 'bg-slate-800/40 border-slate-800 text-slate-400'
          }`}
        >
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-500/30" />
            <span>Candidate Relocation Sites</span>
          </div>
          {layers.sites ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-slate-600" />}
        </button>
      </div>

      {/* Opacity Slider */}
      <div className="pt-2 border-t border-slate-800 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center space-x-1">
            <SlidersHorizontal className="w-3 h-3 text-slate-500" />
            <span>Layer Opacity</span>
          </span>
          <span className="font-mono text-slate-300">{Math.round(layers.opacity * 100)}%</span>
        </div>
        <input
          type="range"
          min="0.1"
          max="1.0"
          step="0.05"
          value={layers.opacity}
          onChange={(e) => onLayerChange({ ...layers, opacity: parseFloat(e.target.value) })}
          className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
        />
      </div>

      {/* Map Legend */}
      <div className="pt-2 border-t border-slate-800 space-y-1.5">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Priority Legend</div>
        <div className="grid grid-cols-2 gap-1.5 text-[10px]">
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span className="text-slate-300">P1 Urgent Relocation</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span className="text-slate-300">P2 Planned Relocation</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
            <span className="text-slate-300">P3 Mitigation Req.</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-slate-300">P4 Safe Site / Monitor</span>
          </div>
        </div>
      </div>
    </div>
  );
};
