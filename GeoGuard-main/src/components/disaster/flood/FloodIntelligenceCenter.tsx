import React, { useEffect, useState } from 'react';
import { BaseHazardEvent, Habitation } from '../../../types/geoguard';
import { INITIAL_HAZARD_EVENTS } from '../../../data/hazardData';
import { RiverGaugeMap } from './RiverGaugeMap';
import { RainfallMonsoonTracker } from './RainfallMonsoonTracker';
import { FloodExtentOverlay } from './FloodExtentOverlay';
import { AffectedHabitationsPanel } from '../common/AffectedHabitationsPanel';
import { generateHazardAlerts } from '../../../services/hazardAlertService';
import { Waves } from 'lucide-react';
import { ProvenanceBadge } from '../../common/ProvenanceBadge';

interface FloodIntelligenceCenterProps {
  habitations: Habitation[];
  onSelectHabitationForStudio: (h: Habitation) => void;
}

export const FloodIntelligenceCenter: React.FC<FloodIntelligenceCenterProps> = ({
  habitations,
  onSelectHabitationForStudio,
}) => {
  const floodEvents = INITIAL_HAZARD_EVENTS.filter(
    (e) => e.hazard_type === 'flood' || e.hazard_type === 'heavy_rainfall'
  );

  const [selectedEvent, setSelectedEvent] = useState<BaseHazardEvent | null>(
    floodEvents[0] || null
  );

  useEffect(() => {
    generateHazardAlerts(floodEvents);
  }, [floodEvents]);

  const activeFloods = floodEvents.filter((e) => e.hazard_type === 'flood');
  const activeRainfall = floodEvents.filter((e) => e.hazard_type === 'heavy_rainfall');

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700">
            <Waves className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="font-bold text-base text-slate-900">Flood & Heavy Rainfall Intelligence Console</h2>
            <p className="text-xs text-slate-500">
              Integrated CWC river hydrograph telemetry, IMD precipitation radar, and satellite SAR flood inundation extent.
            </p>
          </div>
        </div>

        <ProvenanceBadge tag="Simulated / Demo Data" />
      </div>

      {/* River Gauge Network Telemetry */}
      <RiverGaugeMap
        floodEvents={activeFloods}
        selectedEvent={selectedEvent}
        onSelectEvent={setSelectedEvent}
      />

      {/* IMD Rainfall Heatmap & Monsoon Spell Tracker */}
      <RainfallMonsoonTracker rainfallEvents={activeRainfall} />

      {/* Flood Extent & Affected Habitations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <FloodExtentOverlay floodEvents={activeFloods} />
        </div>

        <div className="lg:col-span-5 space-y-6">
          {selectedEvent && (
            <AffectedHabitationsPanel
              hazardEvent={selectedEvent}
              habitations={habitations}
              onOpenRelocationStudio={onSelectHabitationForStudio}
            />
          )}
        </div>
      </div>
    </div>
  );
};
