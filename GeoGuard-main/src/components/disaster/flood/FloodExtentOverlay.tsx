import React from 'react';
import { BaseHazardEvent, FloodSpecificData } from '../../../types/geoguard';
import { Layers, Navigation, AlertTriangle } from 'lucide-react';
import { ProvenanceBadge } from '../../common/ProvenanceBadge';

interface FloodExtentOverlayProps {
  floodEvents: BaseHazardEvent[];
}

export const FloodExtentOverlay: React.FC<FloodExtentOverlayProps> = ({ floodEvents }) => {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400">Satellite Inundation Intelligence</span>
          <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <Layers className="w-4 h-4 text-sky-600" />
            <span>Simulated Flood Extent & Synthetic Aperture Radar (SAR) Inundation</span>
          </h3>
        </div>
        <ProvenanceBadge tag="Simulated / Demo Data" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {floodEvents.map((evt) => {
          const data = evt.type_specific_data as FloodSpecificData;
          return (
            <div key={evt.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-extrabold text-slate-900 text-xs">{evt.title}</span>
                  <p className="text-[11px] text-slate-500">{data?.river_or_basin} • {evt.region.district}</p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 font-extrabold border border-rose-200 shrink-0">
                  {data?.estimated_flood_extent_km2 || 15} km² Inundated
                </span>
              </div>

              <div className="space-y-1.5 pt-1 border-t border-slate-200/60">
                <span className="text-[10px] font-bold text-slate-600 uppercase flex items-center space-x-1">
                  <AlertTriangle className="w-3 h-3 text-amber-600" />
                  <span>Affected Road & Bridge Infrastructure</span>
                </span>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {(data?.affected_infrastructure || ['Bridge-NH30', 'Ghat Access Road']).map((infra, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] px-2 py-0.5 rounded bg-white text-slate-700 font-semibold border border-slate-200 flex items-center space-x-1"
                    >
                      <Navigation className="w-2.5 h-2.5 text-rose-500" />
                      <span>{infra}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
