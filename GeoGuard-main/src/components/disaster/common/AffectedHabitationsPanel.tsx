import React from 'react';
import { Habitation, BaseHazardEvent } from '../../../types/geoguard';
import { Home, Users, ArrowRight, ShieldAlert } from 'lucide-react';

interface AffectedHabitationsPanelProps {
  hazardEvent: BaseHazardEvent;
  habitations: Habitation[];
  onOpenRelocationStudio: (habitation: Habitation) => void;
}

export const AffectedHabitationsPanel: React.FC<AffectedHabitationsPanelProps> = ({
  hazardEvent,
  habitations,
  onOpenRelocationStudio,
}) => {
  // Cross-link affected habitations by ID or district proximity
  const affectedList = habitations.filter(
    (h) =>
      hazardEvent.affected_habitation_ids.includes(h.id) ||
      h.district === hazardEvent.region.district
  );

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-2">
          <ShieldAlert className="w-5 h-5 text-rose-600" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">Habitations in Hazard Impact Radius</h3>
            <p className="text-[11px] text-slate-500">Cross-referenced from GeoGuard Habitation Registry</p>
          </div>
        </div>

        <span className="text-xs px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 font-bold border border-rose-200">
          {affectedList.length} Habitations Flagged
        </span>
      </div>

      {affectedList.length === 0 ? (
        <p className="text-xs text-slate-500 italic py-4 text-center">
          No habitations currently flagged in direct impact radius for this hazard event.
        </p>
      ) : (
        <div className="space-y-3">
          {affectedList.map((hab) => (
            <div
              key={hab.id}
              className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-300 transition"
            >
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <Home className="w-4 h-4 text-brand-600" />
                  <span className="font-bold text-slate-900 text-xs">{hab.name}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-slate-200 text-slate-700">
                    {hab.priority}
                  </span>
                </div>
                <div className="flex items-center space-x-3 text-[11px] text-slate-500">
                  <span className="flex items-center space-x-1">
                    <Users className="w-3 h-3 text-slate-400" />
                    <span>Pop: {hab.population.toLocaleString()}</span>
                  </span>
                  <span>District: {hab.district}</span>
                  <span className="text-rose-600 font-semibold">Vulnerability: {hab.vulnerability_score}/100</span>
                </div>
              </div>

              <button
                onClick={() => onOpenRelocationStudio(hab)}
                className="px-3.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs flex items-center justify-center space-x-1.5 transition shadow shrink-0 cursor-pointer"
              >
                <span>Relocate in Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
