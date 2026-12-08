import React, { useState } from 'react';
import { Habitation, RelocationSite } from '../../types/geoguard';
import { MapPin, ChevronRight, ArrowRight } from 'lucide-react';
import { ProvenanceBadge } from '../common/ProvenanceBadge';

interface RegionExplorerProps {
  habitations: Habitation[];
  sites?: RelocationSite[];
  onSelectHabitationForStudio: (h: Habitation) => void;
}

export const RegionExplorer: React.FC<RegionExplorerProps> = ({
  habitations,
  onSelectHabitationForStudio,
}) => {
  const [selectedState, setSelectedState] = useState('Andhra Pradesh');
  const [selectedDistrict, setSelectedDistrict] = useState('Visakhapatnam');

  const states = Array.from(new Set(habitations.map((h) => h.state)));
  const districts = Array.from(new Set(habitations.filter((h) => h.state === selectedState).map((h) => h.district)));

  const filteredHabitations = habitations.filter((h) => {
    const matchesState = h.state === selectedState;
    const matchesDistrict = selectedDistrict === 'All' || h.district === selectedDistrict;
    return matchesState && matchesDistrict;
  });

  return (
    <div className="p-6 space-y-6 bg-[#f4f6fc] min-h-full overflow-y-auto font-sans">
      {/* Breadcrumb Path Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-2 text-xs font-semibold text-slate-700">
        <span className="text-brand-600">India</span>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span>{selectedState}</span>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-slate-900 font-bold">{selectedDistrict} District</span>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-slate-500">({filteredHabitations.length} Monitored Habitations)</span>
      </div>

      {/* Drill-down Selector Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight">
                Geographic Region Explorer
              </h1>
              <ProvenanceBadge tag="Simulated / Demo Data" />
            </div>
            <p className="text-slate-500 text-xs mt-1">
              Hierarchical drill-down across Indian states, disaster-prone districts, mandals, and vulnerable habitations.
            </p>
          </div>

          {/* Drill-down Selectors */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div>
              <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1">State:</label>
              <select
                value={selectedState}
                onChange={(e) => {
                  setSelectedState(e.target.value);
                  setSelectedDistrict('All');
                }}
                className="bg-slate-50 text-slate-900 border border-slate-200 rounded-lg px-3 py-1.5 font-bold focus:outline-none"
              >
                {states.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1">District:</label>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="bg-slate-50 text-slate-900 border border-slate-200 rounded-lg px-3 py-1.5 font-bold focus:outline-none"
              >
                <option value="All">All Districts in {selectedState}</option>
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Habitation Cards in Region */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredHabitations.map((h) => (
          <div
            key={h.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-base text-slate-900">{h.name}</h3>
                  <p className="text-xs text-slate-500 flex items-center mt-0.5">
                    <MapPin className="w-3 h-3 mr-1 text-slate-400" />
                    {h.district}, {h.state}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                    h.priority === 'P1'
                      ? 'bg-rose-100 text-rose-700 border border-rose-200'
                      : 'bg-amber-100 text-amber-700 border border-amber-200'
                  }`}
                >
                  {h.priority} {h.classification}
                </span>
              </div>

              {/* Risk gauge */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Vulnerability Index</span>
                  <span className="font-extrabold text-rose-600">{h.vulnerability_score}/100</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-amber-500 to-rose-500 h-full rounded-full"
                    style={{ width: `${h.vulnerability_score}%` }}
                  />
                </div>
              </div>

              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {h.ai_rationale}
              </p>
            </div>

            <button
              onClick={() => onSelectHabitationForStudio(h)}
              className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs flex items-center justify-center space-x-2 transition shadow"
            >
              <span>Assess Relocation Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
