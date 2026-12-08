import React, { useState } from 'react';
import { BaseHazardEvent, CycloneSpecificData, RelocationSite } from '../../../types/geoguard';
import { INITIAL_RELOCATION_SITES } from '../../../data/demoData';
import { Clock, Layers, Home } from 'lucide-react';

interface CycloneTrackerViewProps {
  cycloneEvents: BaseHazardEvent[];
  selectedCyclone: BaseHazardEvent | null;
  onSelectCyclone?: (c: BaseHazardEvent) => void;
}

export const CycloneTrackerView: React.FC<CycloneTrackerViewProps> = ({
  cycloneEvents,
  selectedCyclone,
}) => {
  const [showHistoricalTracks, setShowHistoricalTracks] = useState<boolean>(false);
  const [scrubIndex, setScrubIndex] = useState<number>(2); // Default to landfall point

  const activeCyclone = selectedCyclone || cycloneEvents[0];
  const typeData = activeCyclone?.type_specific_data as CycloneSpecificData;

  const trackPoints = typeData?.forecast_track || [];

  // Historical Bay of Bengal Cyclones Reference
  const historicalStorms = [
    { name: 'Very Severe Cyclonic Storm Hudhud', year: 2014, landfall: 'Visakhapatnam', maxWind: '185 km/h' },
    { name: 'Very Severe Cyclonic Storm Titli', year: 2018, landfall: 'Srikakulam', maxWind: '150 km/h' },
    { name: 'Extremely Severe Cyclonic Storm Fani', year: 2019, landfall: 'Puri / AP Coast', maxWind: '215 km/h' },
    { name: 'Severe Cyclonic Storm Gulab', year: 2021, landfall: 'Kalingapatnam', maxWind: '95 km/h' },
  ];

  // Calculate emergency shelter capacity matching
  const shelters: RelocationSite[] = INITIAL_RELOCATION_SITES;
  const totalShelterCap = shelters.reduce((acc, s) => acc + (s.infra_capacity.shelter_capacity || 5000), 0);

  return (
    <div className="space-y-6">
      {/* Top Prominent Landfall Countdown & Cyclone Category Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-slate-900 to-indigo-950 p-6 rounded-2xl text-white shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-purple-800/80 pb-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-500 text-white px-2.5 py-0.5 rounded-full">
                {typeData?.category || 'Very Severe Cyclonic Storm'}
              </span>
              <span className="text-xs text-purple-200">Bay of Bengal RSMC Feed</span>
            </div>
            <h2 className="text-xl font-extrabold font-display tracking-tight text-white">
              {typeData?.cyclone_name || 'hudhud-II'}
            </h2>
          </div>

          {/* Landfall Countdown Timer */}
          <div className="bg-white/10 border border-white/20 p-3 rounded-xl backdrop-blur-md text-right shrink-0 space-y-0.5">
            <span className="text-[10px] uppercase font-bold text-purple-300 block flex items-center justify-end space-x-1">
              <Clock className="w-3 h-3 text-purple-300 mr-1" />
              <span>Projected Landfall Countdown</span>
            </span>
            <div className="text-lg font-extrabold text-amber-300 font-mono">
              {typeData?.estimated_landfall?.eta || 'In 20.5 Hours'}
            </div>
            <span className="text-[10px] text-slate-300 block">
              Target: {typeData?.estimated_landfall?.location || 'Visakhapatnam Coast'}
            </span>
          </div>
        </div>

        {/* Current Trajectory Scrub Readout */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
          <div className="p-3 rounded-xl bg-white/10 border border-white/10 space-y-0.5">
            <span className="text-[10px] text-purple-300 block uppercase font-semibold">Max Sustained Wind</span>
            <strong className="text-amber-300 font-extrabold text-sm">{typeData?.max_sustained_wind_kmh} km/h</strong>
          </div>
          <div className="p-3 rounded-xl bg-white/10 border border-white/10 space-y-0.5">
            <span className="text-[10px] text-purple-300 block uppercase font-semibold">Central Pressure</span>
            <strong className="text-white font-extrabold text-sm">{typeData?.central_pressure_hpa} hPa</strong>
          </div>
          <div className="p-3 rounded-xl bg-white/10 border border-white/10 space-y-0.5">
            <span className="text-[10px] text-purple-300 block uppercase font-semibold">Movement Vector</span>
            <strong className="text-white font-extrabold text-sm">{typeData?.movement_direction_speed}</strong>
          </div>
          <div className="p-3 rounded-xl bg-white/10 border border-white/10 space-y-0.5">
            <span className="text-[10px] text-purple-300 block uppercase font-semibold">Storm Surge Zone</span>
            <strong className="text-rose-300 font-extrabold text-sm">{typeData?.storm_surge_risk_zone_km2} km² Coast</strong>
          </div>
        </div>
      </div>

      {/* Scrubbable Forecast Track Timeline */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Projected Trajectory & Intensity Scrubber</h3>
            <p className="text-[11px] text-slate-500">Scrub along the forecast path to inspect intensity changes over time</p>
          </div>

          <button
            onClick={() => setShowHistoricalTracks(!showHistoricalTracks)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-purple-50 hover:text-purple-700 text-slate-700 font-semibold border border-slate-200 transition cursor-pointer text-xs"
          >
            <Layers className="w-3.5 h-3.5 text-purple-600" />
            <span>{showHistoricalTracks ? 'Hide Historical Tracks' : 'Compare Past Bay of Bengal Cyclones'}</span>
          </button>
        </div>

        {/* Track Scrubbing Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {trackPoints.map((pt, idx) => (
            <button
              key={idx}
              onClick={() => setScrubIndex(idx)}
              className={`p-3 rounded-xl border text-left transition cursor-pointer space-y-1 ${
                scrubIndex === idx
                  ? 'bg-purple-50 border-purple-500 shadow-sm ring-2 ring-purple-400/20'
                  : 'bg-white hover:bg-slate-50 border-slate-200'
              }`}
            >
              <span className="text-[10px] font-mono text-slate-400 block">{pt.time}</span>
              <span className="font-bold text-xs text-slate-900 block truncate">{pt.category_at_point}</span>
              <span className="text-[10px] text-purple-700 font-semibold">[{pt.lat}°N, {pt.lng}°E]</span>
            </button>
          ))}
        </div>
      </div>

      {/* Historical Cyclones Comparison Section */}
      {showHistoricalTracks && (
        <div className="bg-white p-5 rounded-2xl border border-purple-200 shadow-sm space-y-3 animate-in fade-in">
          <div className="flex justify-between items-center border-b border-purple-100 pb-2">
            <h4 className="text-xs font-bold text-purple-900 uppercase tracking-wider">
              Historical Bay of Bengal Cyclone Track Comparison
            </h4>
            <span className="text-[10px] font-mono text-purple-600">AP Coast Context (2014 - 2021)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {historicalStorms.map((s) => (
              <div key={s.name} className="p-3 bg-purple-50/60 rounded-xl border border-purple-200 space-y-1">
                <span className="font-extrabold text-slate-900 block text-[11px]">{s.name} ({s.year})</span>
                <p className="text-[10px] text-slate-600">Landfall: <strong>{s.landfall}</strong></p>
                <p className="text-[10px] text-purple-800 font-bold">Peak Wind: {s.maxWind}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Emergency Shelter Capacity Matching Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex justify-between items-center border-b border-slate-100 pb-2">
          <div className="flex items-center space-x-2">
            <Home className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">Cyclone Shelter Capacity & Immediate Evacuation Readiness</h3>
          </div>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-300">
            {totalShelterCap.toLocaleString()} Total Shelter Seats
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {shelters.slice(0, 3).map((site) => (
            <div key={site.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <div className="flex justify-between font-bold text-slate-900">
                <span>{site.name}</span>
                <span className="text-emerald-700">{site.infra_capacity.shelter_capacity || 4000} Capacity</span>
              </div>
              <p className="text-[11px] text-slate-500">{site.district}, {site.state} • Road: {site.road_connection_type}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
