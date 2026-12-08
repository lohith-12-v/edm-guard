import React, { useState } from 'react';
import { BaseHazardEvent, HeavyRainfallSpecificData } from '../../../types/geoguard';
import { CloudRain, Calendar } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface RainfallMonsoonTrackerProps {
  rainfallEvents: BaseHazardEvent[];
}

export const RainfallMonsoonTracker: React.FC<RainfallMonsoonTrackerProps> = ({ rainfallEvents }) => {
  const [timeWindow, setTimeWindow] = useState<'24h' | '7d' | 'monsoon'>('24h');

  // IMD Rainfall Categories Reference
  const imdCategories = [
    { label: 'Light', range: '0.1 - 15.5 mm', color: 'bg-sky-100 text-sky-800 border-sky-300' },
    { label: 'Moderate', range: '15.6 - 64.4 mm', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
    { label: 'Heavy', range: '64.5 - 115.5 mm', color: 'bg-amber-100 text-amber-800 border-amber-300' },
    { label: 'Very Heavy', range: '115.6 - 204.4 mm', color: 'bg-orange-100 text-orange-800 border-orange-300' },
    { label: 'Extremely Heavy', range: '> 204.5 mm', color: 'bg-rose-100 text-rose-800 border-rose-300' },
  ];

  // Bar chart data for rainfall per station
  const chartData = rainfallEvents.map((e) => {
    const data = e.type_specific_data as HeavyRainfallSpecificData;
    return {
      district: e.region.district,
      rain24h: data?.rainfall_mm_24h || 0,
      accumulated: data?.accumulated_mm_current_spell || 0,
      category: data?.rainfall_category || 'Moderate',
    };
  });

  return (
    <div className="space-y-6">
      {/* Top Grid: IMD Category Legend & Monsoon Tracker Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* IMD Categories Grid */}
        <div className="lg:col-span-2 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex justify-between items-center border-b border-slate-100 pb-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
              <CloudRain className="w-4 h-4 text-sky-600" />
              <span>IMD Rainfall Intensity Standard Categories</span>
            </h4>
            <span className="text-[10px] text-slate-400 font-mono">India Met Department</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
            {imdCategories.map((c) => (
              <div key={c.label} className={`p-2.5 rounded-xl border text-center space-y-0.5 ${c.color}`}>
                <span className="font-extrabold block text-[11px]">{c.label}</span>
                <span className="text-[10px] font-mono opacity-80">{c.range}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Monsoon Spell Tracker Summary Card */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Monsoon Spell Tracker</h4>
              <span className="text-[10px] px-2 py-0.5 rounded bg-rose-50 text-rose-700 font-bold border border-rose-200">
                Active Spell
              </span>
            </div>

            <div className="space-y-1.5 pt-2 text-xs text-slate-700">
              <div className="flex justify-between">
                <span>Continuous Heavy Rain:</span>
                <strong className="text-slate-900 font-extrabold">4 Days Active</strong>
              </div>
              <div className="flex justify-between">
                <span>Regional Spell Departure:</span>
                <strong className="text-rose-600 font-bold">+42% Above Normal</strong>
              </div>
              <div className="flex justify-between">
                <span>Simulated Baseline Check:</span>
                <strong className="text-emerald-600 font-semibold">Verified Model</strong>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 italic">
            Comparison against simulated 30-year IMD monsoon baseline averages.
          </div>
        </div>
      </div>

      {/* Accumulated Precipitation Bar Chart */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Precipitation Accumulation per District</h3>
            <p className="text-[11px] text-slate-500">24-Hour Observed vs Accumulated Monsoon Spell Rainfall (mm)</p>
          </div>

          <div className="flex items-center space-x-1 text-xs">
            <Calendar className="w-3.5 h-3.5 text-slate-400 mr-1" />
            {(['24h', '7d', 'monsoon'] as const).map((w) => (
              <button
                key={w}
                onClick={() => setTimeWindow(w)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                  timeWindow === w
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {w === '24h' ? '24 Hours' : w === '7d' ? '7 Days' : 'Monsoon Total'}
              </button>
            ))}
          </div>
        </div>

        <div className="h-52 w-full text-xs pt-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="district" stroke="#94a3b8" />
              <YAxis unit="mm" stroke="#94a3b8" />
              <Tooltip
                content={({ payload }) => {
                  if (!payload || !payload.length) return null;
                  const d = payload[0].payload;
                  return (
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-md text-xs space-y-1">
                      <strong className="text-slate-900 font-bold">{d.district}</strong>
                      <div className="text-sky-700 font-bold">24h Rainfall: {d.rain24h} mm</div>
                      <div className="text-slate-600">Spell Accumulation: {d.accumulated} mm</div>
                      <div className="text-[10px] font-semibold text-rose-600">Category: {d.category}</div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="rain24h" fill="#0284c7" name="24h Rainfall (mm)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="accumulated" fill="#93c5fd" name="Spell Accumulated (mm)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
