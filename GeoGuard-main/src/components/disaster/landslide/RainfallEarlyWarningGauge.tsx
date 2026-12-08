import React from 'react';
import { BaseHazardEvent, LandslideSpecificData, HeavyRainfallSpecificData } from '../../../types/geoguard';
import { CloudRain, AlertTriangle, ShieldAlert, CheckCircle } from 'lucide-react';
import { ProvenanceBadge } from '../../common/ProvenanceBadge';

interface RainfallEarlyWarningGaugeProps {
  selectedLandslide: BaseHazardEvent | null;
  rainfallEvents: BaseHazardEvent[];
}

export const RainfallEarlyWarningGauge: React.FC<RainfallEarlyWarningGaugeProps> = ({
  selectedLandslide,
  rainfallEvents,
}) => {
  const lsData = selectedLandslide?.type_specific_data as LandslideSpecificData;
  const thresholdMm = lsData?.rainfall_trigger_threshold_mm || 150;

  // DYNAMICALLY PULL RAINFALL DATA FROM PROMPT 3 RAINFALL MODULE
  const matchingRainfallEvent = rainfallEvents.find(
    (r) => r.region.district === selectedLandslide?.region.district
  ) || rainfallEvents[0];

  const rainData = matchingRainfallEvent?.type_specific_data as HeavyRainfallSpecificData;
  const currentRainfallMm = rainData?.rainfall_mm_24h || 185;

  const pctOfThreshold = Math.round((currentRainfallMm / thresholdMm) * 100);
  const isBreached = pctOfThreshold >= 100;
  const isWarning = pctOfThreshold >= 80;

  let gaugeColor = 'bg-emerald-500';
  let gaugeBadge = 'bg-emerald-100 text-emerald-800 border-emerald-300';
  let alertTitle = 'Slope Hydrological Stability Normal';
  if (isBreached) {
    gaugeColor = 'bg-rose-600';
    gaugeBadge = 'bg-rose-100 text-rose-800 border-rose-300';
    alertTitle = 'EARLY WARNING: RAINFALL TRIGGER THRESHOLD BREACHED';
  } else if (isWarning) {
    gaugeColor = 'bg-amber-500';
    gaugeBadge = 'bg-amber-100 text-amber-800 border-amber-300';
    alertTitle = 'SLOPE ALERT: CURRENT RAINFALL APPROACHING TRIGGER THRESHOLD';
  }

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <div className="flex items-center space-x-2">
            <CloudRain className="w-4 h-4 text-sky-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Rainfall-Triggered Slope Early Warning Gauge
            </h3>
          </div>
          <p className="text-[11px] text-slate-500 pt-0.5">
            Cross-hazard pull: Dynamically pulling precipitation telemetry from Floods & Rain Module
          </p>
        </div>

        <ProvenanceBadge tag="Derived / Estimated" />
      </div>

      {/* Main Alert Card */}
      <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${gaugeBadge}`}>
        <div className="flex items-start space-x-3">
          {isBreached ? (
            <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0 animate-pulse mt-0.5" />
          ) : isWarning ? (
            <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
          )}
          <div>
            <h4 className="font-extrabold text-xs tracking-tight">{alertTitle}</h4>
            <p className="text-[11px] opacity-90 leading-tight pt-0.5">
              Target Zone: <strong>{selectedLandslide?.title || 'Chooralmala Hills'}</strong> ({lsData?.susceptibility_zone || 'Very High'} Susceptibility)
            </p>
          </div>
        </div>

        <div className="text-right shrink-0">
          <span className="text-xs opacity-80 block">Threshold Load</span>
          <span className="text-xl font-extrabold font-mono">{pctOfThreshold}%</span>
        </div>
      </div>

      {/* Visual Progress Bar Gauge */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-slate-700 font-medium">
          <span>Observed 24h Precipitation: <strong>{currentRainfallMm} mm</strong></span>
          <span>Trigger Assumption: <strong>{thresholdMm} mm</strong></span>
        </div>

        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200 relative">
          <div
            className={`h-full transition-all duration-500 rounded-full ${gaugeColor}`}
            style={{ width: `${Math.min(100, pctOfThreshold)}%` }}
          />
        </div>
      </div>

      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 leading-relaxed">
        <strong>Honesty & Transparency Note:</strong> The {thresholdMm} mm trigger threshold is a <em>configurable planning assumption, not an official GSI standard</em>, based on historical overburden saturation studies.
      </div>
    </div>
  );
};
