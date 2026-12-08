import React, { useEffect, useState } from 'react';
import { BaseHazardEvent, Habitation, EarthquakeSpecificData } from '../../../types/geoguard';
import { INITIAL_HAZARD_EVENTS } from '../../../data/hazardData';
import { fetchLiveUSGSEarthquakes } from '../../../services/usgsEarthquakeService';
import { Earthquake3DVisualizer } from './Earthquake3DVisualizer';
import { SeismographWaveform } from './SeismographWaveform';
import { EarthquakeAnalyticsPanel } from './EarthquakeAnalyticsPanel';
import { AffectedHabitationsPanel } from '../common/AffectedHabitationsPanel';
import { generateHazardAlerts } from '../../../services/hazardAlertService';
import { ProvenanceBadge } from '../../common/ProvenanceBadge';
import { Activity, RefreshCw, Radio } from 'lucide-react';

interface EarthquakeIntelligenceCenterProps {
  habitations: Habitation[];
  onSelectHabitationForStudio: (h: Habitation) => void;
}

export const EarthquakeIntelligenceCenter: React.FC<EarthquakeIntelligenceCenterProps> = ({
  habitations,
  onSelectHabitationForStudio,
}) => {
  const seedEarthquakes = INITIAL_HAZARD_EVENTS.filter((e) => e.hazard_type === 'earthquake');
  const [earthquakes, setEarthquakes] = useState<BaseHazardEvent[]>(seedEarthquakes);
  const [selectedEarthquake, setSelectedEarthquake] = useState<BaseHazardEvent | null>(
    seedEarthquakes[0] || null
  );
  const [isLoadingLive, setIsLoadingLive] = useState<boolean>(false);
  const [liveStatusMessage, setLiveStatusMessage] = useState<string | null>(null);

  // Fetch live USGS feed on mount
  useEffect(() => {
    handleFetchLiveUSGS();
  }, []);

  const handleFetchLiveUSGS = async () => {
    setIsLoadingLive(true);
    const liveEvents = await fetchLiveUSGSEarthquakes();
    setIsLoadingLive(false);

    if (liveEvents.length > 0) {
      setEarthquakes([...liveEvents, ...seedEarthquakes]);
      setLiveStatusMessage(`Fetched ${liveEvents.length} Live events from USGS Public GeoJSON API`);
    } else {
      setLiveStatusMessage('Using honest fallback seed catalog (USGS API unreachable or rate-limited)');
    }
  };

  // Auto-generate alerts into system for high severity events
  useEffect(() => {
    generateHazardAlerts(earthquakes);
  }, [earthquakes]);

  const selectedData = selectedEarthquake?.type_specific_data as EarthquakeSpecificData;

  return (
    <div className="space-y-6">
      {/* Top Banner Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="font-bold text-sm text-slate-900">Seismological Monitoring Console (Zone II - V Coverage)</h2>
            <p className="text-xs text-slate-500">
              Real-time USGS GeoJSON feed integration, 3D depth-encoded epicenter vault, and aftershock rollup engine.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <ProvenanceBadge tag={selectedEarthquake?.data_provenance || 'Simulated / Demo Data'} />
          <button
            onClick={handleFetchLiveUSGS}
            disabled={isLoadingLive}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-brand-50 hover:text-brand-600 text-slate-700 font-semibold border border-slate-200 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLive ? 'animate-spin text-brand-600' : 'text-slate-500'}`} />
            <span>{isLoadingLive ? 'Polling USGS...' : 'Poll USGS Feed'}</span>
          </button>
        </div>
      </div>

      {liveStatusMessage && (
        <div className="px-4 py-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-xs flex items-center space-x-2">
          <Radio className="w-3.5 h-3.5 text-sky-600 shrink-0" />
          <span>{liveStatusMessage}</span>
        </div>
      )}

      {/* 3D Seismological Vault Visualizer */}
      <Earthquake3DVisualizer
        earthquakes={earthquakes}
        selectedEarthquake={selectedEarthquake}
        onSelectEarthquake={setSelectedEarthquake}
      />

      {/* Simulated Seismograph Waveform Trace */}
      <SeismographWaveform selectedEarthquake={selectedEarthquake} />

      {/* Grid: Left Analytics Scatter Plots & Table, Right Affected Habitations Handoff */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <EarthquakeAnalyticsPanel
            earthquakes={earthquakes}
            selectedEarthquake={selectedEarthquake}
            onSelectEarthquake={setSelectedEarthquake}
          />
        </div>

        <div className="lg:col-span-4 space-y-6">
          {selectedEarthquake && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
              <div className="border-b border-slate-100 pb-2">
                <span className="text-[10px] uppercase font-bold text-slate-400">Selected Event Summary</span>
                <h3 className="font-extrabold text-slate-900 text-sm">{selectedEarthquake.title}</h3>
              </div>

              <div className="space-y-2 text-slate-600">
                <div className="flex justify-between">
                  <span>Magnitude:</span>
                  <strong className="text-rose-600">Mw {selectedData?.magnitude}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Focal Depth:</span>
                  <strong>{selectedData?.depth_km} km</strong>
                </div>
                <div className="flex justify-between">
                  <span>Modified Mercalli (MMI):</span>
                  <strong>Level {selectedData?.intensity_mmi}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Tectonic Setting:</span>
                  <strong className="truncate max-w-[160px]">{selectedData?.tectonic_setting}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Felt Reports:</span>
                  <strong>{selectedData?.felt_reports?.toLocaleString() || 'N/A'}</strong>
                </div>
              </div>
            </div>
          )}

          {selectedEarthquake && (
            <AffectedHabitationsPanel
              hazardEvent={selectedEarthquake}
              habitations={habitations}
              onOpenRelocationStudio={onSelectHabitationForStudio}
            />
          )}
        </div>
      </div>
    </div>
  );
};
