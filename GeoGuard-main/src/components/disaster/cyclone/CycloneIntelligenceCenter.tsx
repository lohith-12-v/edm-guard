import React, { useEffect, useState } from 'react';
import { BaseHazardEvent, Habitation } from '../../../types/geoguard';
import { INITIAL_HAZARD_EVENTS } from '../../../data/hazardData';
import { CycloneTrackerView } from './CycloneTrackerView';
import { AffectedHabitationsPanel } from '../common/AffectedHabitationsPanel';
import { generateHazardAlerts } from '../../../services/hazardAlertService';
import { Wind } from 'lucide-react';
import { ProvenanceBadge } from '../../common/ProvenanceBadge';

interface CycloneIntelligenceCenterProps {
  habitations: Habitation[];
  onSelectHabitationForStudio: (h: Habitation) => void;
}

export const CycloneIntelligenceCenter: React.FC<CycloneIntelligenceCenterProps> = ({
  habitations,
  onSelectHabitationForStudio,
}) => {
  const cycloneEvents = INITIAL_HAZARD_EVENTS.filter((e) => e.hazard_type === 'cyclone');
  const [selectedCyclone, setSelectedCyclone] = useState<BaseHazardEvent | null>(
    cycloneEvents[0] || null
  );

  useEffect(() => {
    generateHazardAlerts(cycloneEvents);
  }, [cycloneEvents]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-purple-100 text-purple-700">
            <Wind className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="font-bold text-base text-slate-900">Tropical Cyclone & Storm Surge Intelligence Console</h2>
            <p className="text-xs text-slate-500">
              IMD RSMC forecast trajectory cones, landfall ETAs, coastal storm surge risk zones, and emergency shelter capacity.
            </p>
          </div>
        </div>

        <ProvenanceBadge tag="Simulated / Demo Data" />
      </div>

      {/* Main Live Cyclone Tracker View */}
      <CycloneTrackerView
        cycloneEvents={cycloneEvents}
        selectedCyclone={selectedCyclone}
        onSelectCyclone={setSelectedCyclone}
      />

      {/* Affected Habitations & Relocation Studio Handoff */}
      {selectedCyclone && (
        <AffectedHabitationsPanel
          hazardEvent={selectedCyclone}
          habitations={habitations}
          onOpenRelocationStudio={onSelectHabitationForStudio}
        />
      )}
    </div>
  );
};
