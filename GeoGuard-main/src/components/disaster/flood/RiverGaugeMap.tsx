import React, { useState } from 'react';
import { BaseHazardEvent, FloodSpecificData } from '../../../types/geoguard';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import { Activity, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface RiverGaugeMapProps {
  floodEvents: BaseHazardEvent[];
  selectedEvent: BaseHazardEvent | null;
  onSelectEvent: (event: BaseHazardEvent) => void;
}

export const RiverGaugeMap: React.FC<RiverGaugeMapProps> = ({
  floodEvents,
  selectedEvent,
  onSelectEvent,
}) => {
  const [selectedStationId, setSelectedStationId] = useState<string>(
    selectedEvent?.id || floodEvents[0]?.id || ''
  );

  const activeStation = floodEvents.find((e) => e.id === selectedStationId) || floodEvents[0];
  const typeData = activeStation?.type_specific_data as FloodSpecificData;

  const currentLevel = typeData?.gauge_level_m || 10.0;
  const warningLevel = typeData?.warning_level_m || 9.0;
  const dangerLevel = typeData?.danger_level_m || 12.0;

  // Generate simulated 24h level trend history for chart
  const timePoints = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', 'Now'];
  const chartData = timePoints.map((time, idx) => {
    const delta = (idx - 6) * 0.4;
    const val = Math.max(0, currentLevel + delta + (Math.sin(idx) * 0.3));
    return {
      time,
      level: Math.round(val * 10) / 10,
      warning: warningLevel,
      danger: dangerLevel,
    };
  });

  return (
    <div className="space-y-4">
      {/* Top Gauge Network Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {floodEvents.map((evt) => {
          const data = evt.type_specific_data as FloodSpecificData;
          const isSelected = activeStation?.id === evt.id;
          const isAboveDanger = (data?.gauge_level_m || 0) >= (data?.danger_level_m || 999);
          const isAboveWarning = (data?.gauge_level_m || 0) >= (data?.warning_level_m || 999);

          let badgeStyle = 'bg-emerald-100 text-emerald-800 border-emerald-300';
          let statusLabel = 'Normal Level';
          if (isAboveDanger) {
            badgeStyle = 'bg-rose-100 text-rose-800 border-rose-300';
            statusLabel = 'ABOVE DANGER';
          } else if (isAboveWarning) {
            badgeStyle = 'bg-amber-100 text-amber-800 border-amber-300';
            statusLabel = 'NEAR WARNING';
          }

          return (
            <div
              key={evt.id}
              onClick={() => {
                setSelectedStationId(evt.id);
                onSelectEvent(evt);
              }}
              className={`p-4 rounded-xl border transition cursor-pointer space-y-2 ${
                isSelected
                  ? 'bg-brand-50 border-brand-400 shadow-md ring-2 ring-brand-400/20'
                  : 'bg-white hover:bg-slate-50 border-slate-200 shadow-sm'
              }`}
            >
              <div className="flex justify-between items-start">
                <span className="text-[10px] uppercase font-bold text-slate-500">{data?.river_or_basin}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeStyle}`}>
                  {statusLabel}
                </span>
              </div>

              <h4 className="font-bold text-xs text-slate-900 leading-tight">{evt.title}</h4>

              <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-xs">
                <span className="text-slate-500 font-medium">Gauge Level:</span>
                <strong className="text-slate-900 font-extrabold text-sm">{data?.gauge_level_m} m</strong>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected River Gauge Hydrograph Trend Line Chart */}
      {activeStation && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400">{typeData?.river_or_basin} Gauge Hydrograph</span>
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <Activity className="w-4 h-4 text-brand-600" />
                <span>{activeStation.title}</span>
              </h3>
            </div>

            <div className="flex items-center space-x-4 text-xs font-semibold">
              <div className="flex items-center space-x-1 text-slate-600">
                <span>Trend:</span>
                {typeData?.trend === 'rising' ? (
                  <span className="text-rose-600 font-bold flex items-center">
                    Rising <TrendingUp className="w-3.5 h-3.5 ml-0.5" />
                  </span>
                ) : typeData?.trend === 'falling' ? (
                  <span className="text-emerald-600 font-bold flex items-center">
                    Falling <TrendingDown className="w-3.5 h-3.5 ml-0.5" />
                  </span>
                ) : (
                  <span className="text-slate-600 font-bold flex items-center">
                    Steady <Minus className="w-3.5 h-3.5 ml-0.5" />
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-2 text-[11px]">
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                  Warning: {warningLevel}m
                </span>
                <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">
                  Danger: {dangerLevel}m
                </span>
              </div>
            </div>
          </div>

          <div className="h-56 w-full text-xs pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis domain={['auto', 'auto']} stroke="#94a3b8" unit="m" />
                <Tooltip
                  content={({ payload }) => {
                    if (!payload || !payload.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-md text-xs space-y-1">
                        <div className="font-bold text-slate-900">{d.time} Hydrograph Reading</div>
                        <div className="text-brand-700 font-extrabold text-sm">Level: {d.level} m</div>
                        <div className="text-[10px] text-amber-700">Warning Threshold: {d.warning} m</div>
                        <div className="text-[10px] text-rose-700">Danger Threshold: {d.danger} m</div>
                      </div>
                    );
                  }}
                />
                <ReferenceLine y={warningLevel} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: 'Warning Mark', fill: '#d97706', fontSize: 10 }} />
                <ReferenceLine y={dangerLevel} stroke="#ef4444" strokeDasharray="4 4" label={{ value: 'Danger Mark', fill: '#dc2626', fontSize: 10 }} />
                <Line type="monotone" dataKey="level" stroke="#0284c7" strokeWidth={3} dot={{ r: 4, fill: '#0284c7' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
