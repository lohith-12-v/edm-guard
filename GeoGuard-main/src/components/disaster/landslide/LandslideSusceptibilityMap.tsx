import React from 'react';
import { BaseHazardEvent, LandslideSpecificData } from '../../../types/geoguard';
import { Mountain } from 'lucide-react';
import { ProvenanceBadge } from '../../common/ProvenanceBadge';

interface LandslideSusceptibilityMapProps {
  landslideEvents: BaseHazardEvent[];
  selectedEvent: BaseHazardEvent | null;
  onSelectEvent: (event: BaseHazardEvent) => void;
}

export const LandslideSusceptibilityMap: React.FC<LandslideSusceptibilityMapProps> = ({
  landslideEvents,
  selectedEvent,
  onSelectEvent,
}) => {
  const gsiZones = [
    { zone: 'Very High', color: 'bg-rose-100 text-rose-800 border-rose-300', desc: 'Slope > 35° • Active Debris Flow Belt (Chooralmala / Wayanad)' },
    { zone: 'High', color: 'bg-amber-100 text-amber-800 border-amber-300', desc: 'Slope 25° - 35° • Ghat Road Corridor (Araku Pass / Visakhapatnam)' },
    { zone: 'Moderate', color: 'bg-sky-100 text-sky-800 border-sky-300', desc: 'Slope 15° - 25° • Weathered Overburden Slopes' },
    { zone: 'Low', color: 'bg-emerald-100 text-emerald-800 border-emerald-300', desc: 'Slope < 15° • Stable Bedrock Terrain' },
  ];

  return (
    <div className="space-y-4">
      {/* GSI Susceptibility Zonation Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">GSI NLSM Standard Classification</span>
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <Mountain className="w-4 h-4 text-amber-700" />
              <span>National Landslide Susceptibility Mapping (GSI NLSM Zonation)</span>
            </h3>
          </div>
          <ProvenanceBadge tag="Simulated / Demo Data" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {gsiZones.map((z) => (
            <div key={z.zone} className={`p-3 rounded-xl border space-y-1 ${z.color}`}>
              <span className="font-extrabold text-xs block">{z.zone} Susceptibility</span>
              <p className="text-[10px] opacity-90 leading-tight">{z.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Landslide Hazards List Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {landslideEvents.map((evt) => {
          const data = evt.type_specific_data as LandslideSpecificData;
          const isSelected = selectedEvent?.id === evt.id;
          return (
            <div
              key={evt.id}
              onClick={() => onSelectEvent(evt)}
              className={`p-4 rounded-xl border transition cursor-pointer space-y-2 ${
                isSelected
                  ? 'bg-amber-50/80 border-amber-400 shadow-md ring-2 ring-amber-400/20'
                  : 'bg-white hover:bg-slate-50 border-slate-200 shadow-sm'
              }`}
            >
              <div className="flex justify-between items-start">
                <span className="text-[10px] uppercase font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded border border-amber-200">
                  {data?.susceptibility_zone || 'High'} Zone
                </span>
                <span className="text-xs text-slate-500 font-mono">{evt.detected_at}</span>
              </div>

              <h4 className="font-bold text-xs text-slate-900 leading-tight">{evt.title}</h4>

              <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-600 pt-2 border-t border-slate-100">
                <div>Slope: <strong>{data?.slope_angle_deg}°</strong></div>
                <div>Moisture: <strong>{Math.round((data?.soil_moisture_index || 0.8) * 100)}%</strong></div>
                <div className="text-rose-600 font-bold">Risk: {evt.severity_label}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
