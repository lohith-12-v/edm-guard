import React from 'react';
import { Habitation, RelocationSite } from '../../types/geoguard';
import { X, ArrowRight, MapPin, Users, Activity } from 'lucide-react';
import { ProvenanceBadge } from '../common/ProvenanceBadge';

interface MapDrawerProps {
  selectedHabitation: Habitation | null;
  selectedSite: RelocationSite | null;
  onClose: () => void;
  onSelectHabitationForStudio: (h: Habitation) => void;
}

export const MapDrawer: React.FC<MapDrawerProps> = ({
  selectedHabitation,
  selectedSite,
  onClose,
  onSelectHabitationForStudio,
}) => {
  if (!selectedHabitation && !selectedSite) return null;

  return (
    <div className="absolute top-4 left-4 z-20 w-80 max-h-[calc(100%-2rem)] bg-white/95 border border-slate-200 rounded-2xl shadow-2xl backdrop-blur-md overflow-y-auto p-4 space-y-4 text-xs animate-in slide-in-from-left duration-200">
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600">
          {selectedHabitation ? 'Vulnerable Habitation Intelligence' : 'Relocation Site Profile'}
        </span>
        <button
          onClick={onClose}
          className="w-6 h-6 rounded-md bg-slate-100 text-slate-500 hover:text-slate-900 flex items-center justify-center transition"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {selectedHabitation && (
        <div className="space-y-4">
          {/* Header & Badges */}
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">{selectedHabitation.name}</h3>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                selectedHabitation.priority === 'P1' ? 'bg-rose-100 text-rose-700 border border-rose-200' :
                selectedHabitation.priority === 'P2' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                'bg-sky-100 text-sky-700 border border-sky-200'
              }`}>
                {selectedHabitation.priority} {selectedHabitation.classification}
              </span>
            </div>
            <p className="text-slate-500 text-[11px] flex items-center mt-1">
              <MapPin className="w-3 h-3 mr-1 text-slate-400" />
              {selectedHabitation.district}, {selectedHabitation.state}
            </p>
          </div>

          <ProvenanceBadge tag={selectedHabitation.provenance} />

          {/* Vulnerability Index Card */}
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-700 font-semibold">Vulnerability Index</span>
              <span className="text-base font-extrabold text-rose-600">{selectedHabitation.vulnerability_score}/100</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-amber-500 to-rose-500 h-full rounded-full"
                style={{ width: `${selectedHabitation.vulnerability_score}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-500">
              Confidence Rating: <strong className="text-emerald-700 font-bold">{selectedHabitation.confidence}</strong>
            </p>
          </div>

          {/* Demographics & Terrain */}
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
              <span className="text-slate-500 block text-[10px]">Population</span>
              <span className="font-bold text-slate-900 flex items-center mt-0.5">
                <Users className="w-3 h-3 mr-1 text-sky-600" />
                {selectedHabitation.population.toLocaleString()}
              </span>
            </div>
            <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
              <span className="text-slate-500 block text-[10px]">Terrain</span>
              <span className="font-bold text-slate-800 truncate block mt-0.5">{selectedHabitation.terrain}</span>
            </div>
          </div>

          {/* AI Rationale */}
          <div className="bg-brand-50/60 p-2.5 rounded-lg border border-brand-200 space-y-1">
            <span className="text-[10px] font-bold text-brand-700 flex items-center">
              <Activity className="w-3 h-3 mr-1" />
              AI Risk Rationale
            </span>
            <p className="text-[11px] text-slate-700 leading-relaxed">{selectedHabitation.ai_rationale}</p>
          </div>

          {/* CTA Button */}
          <button
            onClick={() => onSelectHabitationForStudio(selectedHabitation)}
            className="w-full py-2.5 px-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs flex items-center justify-center space-x-2 shadow-md active:scale-95 transition"
          >
            <span>Assess Relocation Options</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {selectedSite && (
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">{selectedSite.name}</h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                {selectedSite.status}
              </span>
            </div>
            <p className="text-slate-500 text-[11px] flex items-center mt-1">
              <MapPin className="w-3 h-3 mr-1 text-slate-400" />
              {selectedSite.district}, {selectedSite.state}
            </p>
          </div>

          <ProvenanceBadge tag={selectedSite.provenance} />

          {/* Capacity gauge */}
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-700 font-semibold">Safe Max Capacity</span>
              <span className="text-base font-extrabold text-emerald-700">{selectedSite.max_safe_capacity.toLocaleString()} residents</span>
            </div>
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>Existing Load: {selectedSite.existing_population.toLocaleString()}</span>
              <span>Spare: {(selectedSite.max_safe_capacity - selectedSite.existing_population).toLocaleString()}</span>
            </div>
          </div>

          {/* Infra specs */}
          <div className="space-y-1.5 text-[11px]">
            <span className="text-slate-600 font-semibold block text-[10px]">Infrastructure Telemetry</span>
            <div className="grid grid-cols-2 gap-1.5">
              <div className="bg-slate-50 p-2 rounded border border-slate-200 text-slate-700">
                Water: <strong className="text-slate-900">{selectedSite.infra_capacity.water_lpd.toLocaleString()} LPD</strong>
              </div>
              <div className="bg-slate-50 p-2 rounded border border-slate-200 text-slate-700">
                Power: <strong className="text-slate-900">{selectedSite.infra_capacity.power_kw.toLocaleString()} kW</strong>
              </div>
              <div className="bg-slate-50 p-2 rounded border border-slate-200 text-slate-700">
                Hospital Beds: <strong className="text-slate-900">{selectedSite.infra_capacity.hospital_beds}</strong>
              </div>
              <div className="bg-slate-50 p-2 rounded border border-slate-200 text-slate-700">
                School Seats: <strong className="text-slate-900">{selectedSite.infra_capacity.school_seats}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
