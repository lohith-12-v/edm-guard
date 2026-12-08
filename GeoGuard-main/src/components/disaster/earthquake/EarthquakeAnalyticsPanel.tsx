import React, { useState } from 'react';
import { BaseHazardEvent, EarthquakeSpecificData } from '../../../types/geoguard';
import { HazardSeverityBadge } from '../common/HazardSeverityBadge';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Filter, ArrowUpDown, ChevronDown, ChevronRight, HelpCircle, Info, X } from 'lucide-react';

interface EarthquakeAnalyticsPanelProps {
  earthquakes: BaseHazardEvent[];
  selectedEarthquake: BaseHazardEvent | null;
  onSelectEarthquake: (eq: BaseHazardEvent) => void;
}

export const EarthquakeAnalyticsPanel: React.FC<EarthquakeAnalyticsPanelProps> = ({
  earthquakes,
  selectedEarthquake,
  onSelectEarthquake,
}) => {
  const [minMagnitude, setMinMagnitude] = useState<number>(3.0);
  const [sortBy, setSortBy] = useState<'magnitude' | 'depth' | 'time'>('magnitude');
  const [expandedSequenceId, setExpandedSequenceId] = useState<string | null>(null);
  const [showEduModal, setShowEduModal] = useState<boolean>(false);

  // Group aftershocks under their mainshock
  const mainshocks = earthquakes.filter(
    (e) => !(e.type_specific_data as EarthquakeSpecificData)?.is_aftershock_of
  );

  const filteredEarthquakes = mainshocks.filter((e) => {
    const mag = (e.type_specific_data as EarthquakeSpecificData)?.magnitude || 0;
    return mag >= minMagnitude;
  });

  const sortedEarthquakes = [...filteredEarthquakes].sort((a, b) => {
    const dataA = a.type_specific_data as EarthquakeSpecificData;
    const dataB = b.type_specific_data as EarthquakeSpecificData;
    if (sortBy === 'magnitude') return (dataB?.magnitude || 0) - (dataA?.magnitude || 0);
    if (sortBy === 'depth') return (dataA?.depth_km || 0) - (dataB?.depth_km || 0);
    return new Date(b.detected_at).getTime() - new Date(a.detected_at).getTime();
  });

  // Prepare scatter plot data (Magnitude vs Depth)
  const scatterData = earthquakes.map((e) => {
    const data = e.type_specific_data as EarthquakeSpecificData;
    return {
      name: e.title,
      magnitude: data?.magnitude || 4.0,
      depth: data?.depth_km || 10,
      district: e.region.district,
    };
  });

  return (
    <div className="space-y-6">
      {/* Top Charts Row: Mag vs Time / Mag vs Depth Scatter */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Mag vs Depth Scatter */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex justify-between items-center border-b border-slate-100 pb-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Magnitude vs. Focal Depth (km)
            </h4>
            <span className="text-[10px] text-slate-400 font-mono">Shallow (&lt;30km) vs Deep (&gt;70km)</span>
          </div>
          <div className="h-44 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" dataKey="depth" name="Depth (km)" unit="km" stroke="#94a3b8" />
                <YAxis type="number" dataKey="magnitude" name="Magnitude" domain={[3, 8]} stroke="#94a3b8" />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ payload }) => {
                    if (!payload || !payload.length) return null;
                    const data = payload[0].payload;
                    return (
                      <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-md text-xs space-y-0.5">
                        <strong className="text-slate-900 font-bold">{data.name}</strong>
                        <div>Mag: <span className="text-rose-600 font-bold">Mw {data.magnitude}</span></div>
                        <div>Depth: <strong>{data.depth} km</strong></div>
                      </div>
                    );
                  }}
                />
                <Scatter name="Earthquakes" data={scatterData} fill="#ef4444" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* BIS Seismic Zone Summary & Educational Trigger Button */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                India Seismic Zoning Standard (BIS IS 1893)
              </h4>
              <button
                onClick={() => setShowEduModal(true)}
                className="text-[11px] text-brand-600 hover:text-brand-700 font-semibold flex items-center space-x-1 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>What is Mw & MMI?</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs pt-2">
              <div className="p-2 rounded-xl bg-rose-50 border border-rose-200">
                <span className="font-bold text-rose-800 block text-[11px]">Zone V (Very High Risk)</span>
                <span className="text-[10px] text-slate-600">PGA &gt; 0.36g • Himalayan Belt, Kutch, NE</span>
              </div>
              <div className="p-2 rounded-xl bg-amber-50 border border-amber-200">
                <span className="font-bold text-amber-800 block text-[11px]">Zone IV (High Risk)</span>
                <span className="text-[10px] text-slate-600">PGA 0.24g • Jammu & Kashmir, Delhi-NCR</span>
              </div>
              <div className="p-2 rounded-xl bg-sky-50 border border-sky-200">
                <span className="font-bold text-sky-800 block text-[11px]">Zone III (Moderate Risk)</span>
                <span className="text-[10px] text-slate-600">PGA 0.16g • Visakhapatnam / Eastern Ghats</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-800 block text-[11px]">Zone II (Low Risk)</span>
                <span className="text-[10px] text-slate-600">PGA 0.10g • Stable Peninsular Shield</span>
              </div>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 italic">
            Static/Reference data aligned with Bureau of Indian Standards (BIS) classification.
          </div>
        </div>
      </div>

      {/* Main Sortable Earthquakes & Aftershocks Table */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Seismic Event Catalog & Aftershock Clusters</h3>
            <p className="text-[11px] text-slate-500">Rolls aftershock sequences into mainshock clusters</p>
          </div>

          <div className="flex items-center space-x-3 text-xs">
            <div className="flex items-center space-x-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-600 font-medium">Min Mag:</span>
              <select
                value={minMagnitude}
                onChange={(e) => setMinMagnitude(parseFloat(e.target.value))}
                className="px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 font-semibold text-slate-700 text-xs"
              >
                <option value={3.0}>M 3.0+</option>
                <option value={4.0}>M 4.0+</option>
                <option value={5.0}>M 5.0+</option>
                <option value={6.0}>M 6.0+</option>
              </select>
            </div>

            <div className="flex items-center space-x-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-600 font-medium">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 font-semibold text-slate-700 text-xs"
              >
                <option value="magnitude">Highest Magnitude</option>
                <option value="depth">Shallowest Depth</option>
                <option value="time">Most Recent</option>
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {sortedEarthquakes.map((eq) => {
            const data = eq.type_specific_data as EarthquakeSpecificData;
            const aftershocks = earthquakes.filter(
              (sub) => (sub.type_specific_data as EarthquakeSpecificData)?.is_aftershock_of === eq.id
            );
            const isSelected = selectedEarthquake?.id === eq.id;
            const isExpanded = expandedSequenceId === eq.id;

            return (
              <div
                key={eq.id}
                className={`rounded-xl border transition overflow-hidden ${
                  isSelected ? 'border-brand-500 bg-brand-50/50 shadow-sm' : 'border-slate-200 bg-white'
                }`}
              >
                <div
                  onClick={() => onSelectEarthquake(eq)}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/80 transition"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-extrabold text-slate-900 text-sm">{eq.title}</span>
                      {aftershocks.length > 0 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedSequenceId(isExpanded ? null : eq.id);
                          }}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-bold border border-purple-200 flex items-center space-x-1"
                        >
                          <span>{aftershocks.length} Aftershocks</span>
                          {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center space-x-4 text-[11px] text-slate-500">
                      <span>Mag: <strong className="text-rose-600 font-extrabold">Mw {data?.magnitude}</strong></span>
                      <span>Depth: <strong>{data?.depth_km} km</strong></span>
                      <span>MMI: <strong>{data?.intensity_mmi}</strong></span>
                      <span>Tectonic Setting: <strong>{data?.tectonic_setting}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 shrink-0">
                    <HazardSeverityBadge score={eq.severity_score} label={eq.severity_label} />
                  </div>
                </div>

                {/* Expanded Aftershocks Rollup View */}
                {isExpanded && aftershocks.length > 0 && (
                  <div className="bg-slate-50/80 p-3 border-t border-slate-200 space-y-2 text-xs">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Sequence Aftershocks Decaying Timeline
                    </span>
                    <div className="space-y-1.5 pl-4 border-l-2 border-purple-300">
                      {aftershocks.map((af) => {
                        const afData = af.type_specific_data as EarthquakeSpecificData;
                        return (
                          <div
                            key={af.id}
                            onClick={() => onSelectEarthquake(af)}
                            className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200 hover:border-purple-300 transition cursor-pointer"
                          >
                            <span className="font-semibold text-slate-800 text-[11px]">{af.title}</span>
                            <div className="flex items-center space-x-3 text-[10px] text-slate-500">
                              <span className="font-bold text-purple-700">Mw {afData?.magnitude}</span>
                              <span>Depth {afData?.depth_km} km</span>
                              <span>{af.detected_at}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Educational Modal: Moment Magnitude vs MMI */}
      {showEduModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full border border-slate-200 shadow-2xl space-y-4 animate-in fade-in">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900 flex items-center space-x-2">
                <Info className="w-5 h-5 text-brand-600" />
                <span>Seismological Metric Reference</span>
              </h3>
              <button
                onClick={() => setShowEduModal(false)}
                className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <div className="p-3 bg-brand-50 rounded-xl border border-brand-200 space-y-1">
                <strong className="text-brand-900 text-xs block">Moment Magnitude Scale (Mw)</strong>
                <p>
                  Measures total physical energy released at the epicenter based on fault area rupture and slip displacement. Logarithmic scale where each whole step represents a ~32x increase in energy release.
                </p>
              </div>

              <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 space-y-1">
                <strong className="text-rose-900 text-xs block">Modified Mercalli Intensity (MMI I - XII)</strong>
                <p>
                  Measures localized ground shaking severity felt at surface habitations. Dependent on distance from epicenter, focal depth, and local soil amplification.
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowEduModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition"
            >
              Close Guide
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
