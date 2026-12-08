import React, { useEffect, useState } from 'react';
import { BaseHazardEvent, Habitation } from '../../../types/geoguard';
import { INITIAL_HAZARD_EVENTS } from '../../../data/hazardData';
import { LandslideSusceptibilityMap } from './LandslideSusceptibilityMap';
import { RainfallEarlyWarningGauge } from './RainfallEarlyWarningGauge';
import { LandslideEventsLog } from './LandslideEventsLog';
import { AffectedHabitationsPanel } from '../common/AffectedHabitationsPanel';
import { generateHazardAlerts } from '../../../services/hazardAlertService';
import { Mountain } from 'lucide-react';
import { ProvenanceBadge } from '../../common/ProvenanceBadge';

interface LandslideIntelligenceCenterProps {
  habitations: Habitation[];
  onSelectHabitationForStudio: (h: Habitation) => void;
}

export const LandslideIntelligenceCenter: React.FC<LandslideIntelligenceCenterProps> = ({
  habitations,
  onSelectHabitationForStudio,
}) => {
  const landslideEvents = INITIAL_HAZARD_EVENTS.filter((e) => e.hazard_type === 'landslide');
  const rainfallEvents = INITIAL_HAZARD_EVENTS.filter((e) => e.hazard_type === 'heavy_rainfall');

  const [selectedLandslide, setSelectedLandslide] = useState<BaseHazardEvent | null>(
    landslideEvents[0] || null
  );

  useEffect(() => {
    generateHazardAlerts(landslideEvents);
  }, [landslideEvents]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700">
            <Mountain className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="font-bold text-base text-slate-900">Landslide & Slope Stability Intelligence Console</h2>
            <p className="text-xs text-slate-500">
              GSI National Landslide Susceptibility Mapping (NLSM) overlays, slope angles, and rainfall trigger threshold early warning.
            </p>
          </div>
        </div>

        <ProvenanceBadge tag="Simulated / Demo Data" />
      </div>

      {/* GSI Susceptibility Zonation & Event List */}
      <LandslideSusceptibilityMap
        landslideEvents={landslideEvents}
        selectedEvent={selectedLandslide}
        onSelectEvent={setSelectedLandslide}
      />

      {/* Dynamic Rainfall-Triggered Early Warning Gauge */}
      <RainfallEarlyWarningGauge
        selectedLandslide={selectedLandslide}
        rainfallEvents={rainfallEvents}
      />

      {/* Grid: Left Landslide Events & Road Blockage Log, Right Affected Habitations Handoff */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <LandslideEventsLog landslideEvents={landslideEvents} />
        </div>

        <div className="lg:col-span-5 space-y-6">
          {selectedLandslide && (
            <AffectedHabitationsPanel
              hazardEvent={selectedLandslide}
              habitations={habitations}
              onOpenRelocationStudio={onSelectHabitationForStudio}
            />
          )}
        </div>
      </div>
    </div>
  );
};
