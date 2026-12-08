import React, { useState } from 'react';
import { Habitation, RelocationSite, SimulationParams } from '../../types/geoguard';
import { runWhatIfSimulation, SimulationResult } from '../../services/simulatorEngine';
import { Sliders, PlayCircle, RotateCcw, ShieldAlert, CloudRain, Waves, Users } from 'lucide-react';
import { ProvenanceBadge } from '../common/ProvenanceBadge';

interface ScenarioSimulatorProps {
  baseHabitations: Habitation[];
  baseSites: RelocationSite[];
}

export const ScenarioSimulator: React.FC<ScenarioSimulatorProps> = ({
  baseHabitations,
  baseSites,
}) => {
  const [params, setParams] = useState<SimulationParams>({
    rainfall_increase_mm: 120,
    river_level_increase_m: 2.2,
    population_surge_pct: 10,
    road_blockage_active: true,
    power_grid_failure: false,
  });

  const simResult: SimulationResult = runWhatIfSimulation(baseHabitations, baseSites, params);

  const resetParams = () => {
    setParams({
      rainfall_increase_mm: 0,
      river_level_increase_m: 0,
      population_surge_pct: 0,
      road_blockage_active: false,
      power_grid_failure: false,
    });
  };

  return (
    <div className="p-6 space-y-6 bg-[#f4f6fc] min-h-full overflow-y-auto font-sans">
      {/* Top Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight flex items-center space-x-2">
              <PlayCircle className="w-6 h-6 text-brand-600" />
              <span>What-If Scenario Simulator</span>
            </h1>
            <ProvenanceBadge tag="Derived / Estimated" />
          </div>
          <p className="text-slate-500 text-xs mt-1">
            Simulate climate triggers, extreme rainfall, river level surges, and infrastructure failures to test system carrying capacity resilience.
          </p>
        </div>

        <button
          onClick={resetParams}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Simulation Controls</span>
        </button>
      </div>

      {/* Grid: Left Controls, Right Live Diff Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Sliders & Parameter Controls */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2 border-b border-slate-200 pb-3">
            <Sliders className="w-4 h-4 text-brand-600" />
            <span>Simulation Parameters</span>
          </h2>

          {/* Rainfall Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span className="flex items-center space-x-1.5">
                <CloudRain className="w-4 h-4 text-sky-600" />
                <span>Precipitation Surge</span>
              </span>
              <span className="font-mono text-sky-700 font-bold">+{params.rainfall_increase_mm} mm/24hr</span>
            </div>
            <input
              type="range"
              min="0"
              max="300"
              step="10"
              value={params.rainfall_increase_mm}
              onChange={(e) => setParams({ ...params, rainfall_increase_mm: parseInt(e.target.value) })}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-500"
            />
          </div>

          {/* River Level Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span className="flex items-center space-x-1.5">
                <Waves className="w-4 h-4 text-brand-600" />
                <span>River Gauge Level Rise</span>
              </span>
              <span className="font-mono text-brand-700 font-bold">+{params.river_level_increase_m.toFixed(1)} m</span>
            </div>
            <input
              type="range"
              min="0"
              max="5.0"
              step="0.1"
              value={params.river_level_increase_m}
              onChange={(e) => setParams({ ...params, river_level_increase_m: parseFloat(e.target.value) })}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-500"
            />
          </div>

          {/* Population Growth Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span className="flex items-center space-x-1.5">
                <Users className="w-4 h-4 text-purple-600" />
                <span>Population Displacement Surge</span>
              </span>
              <span className="font-mono text-purple-700 font-bold">+{params.population_surge_pct}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="5"
              value={params.population_surge_pct}
              onChange={(e) => setParams({ ...params, population_surge_pct: parseInt(e.target.value) })}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
          </div>

          {/* Infrastructure Failure Toggles */}
          <div className="space-y-3 pt-3 border-t border-slate-200 text-xs">
            <span className="font-bold text-slate-500 block uppercase text-[10px] tracking-wider">Infrastructure Stress Toggles</span>
            
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
              <span className="text-slate-700 font-medium">Road Network & Bridge Outage</span>
              <input
                type="checkbox"
                checked={params.road_blockage_active}
                onChange={(e) => setParams({ ...params, road_blockage_active: e.target.checked })}
                className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-0"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
              <span className="text-slate-700 font-medium">Regional Power Grid Failure</span>
              <input
                type="checkbox"
                checked={params.power_grid_failure}
                onChange={(e) => setParams({ ...params, power_grid_failure: e.target.checked })}
                className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-0"
              />
            </label>
          </div>
        </div>

        {/* Right 2 Columns: Current vs. Simulated Live Comparison */}
        <div className="lg:col-span-2 space-y-6">
          {/* Summary Delta Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="bg-white p-4 rounded-xl border border-rose-200 shadow-sm space-y-1">
              <span className="text-slate-500 font-semibold block">Newly Urgent Red Zones</span>
              <div className="text-2xl font-extrabold text-rose-600 font-display">
                +{simResult.summary.urgent_count_delta} <span className="text-xs text-rose-500 font-normal">Villages</span>
              </div>
              <p className="text-[11px] text-slate-500">P1 Classification Threshold Breached</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-slate-500 font-semibold block">Avg Risk Index Shift</span>
              <div className="text-2xl font-extrabold text-amber-600 font-display">
                +{simResult.summary.avg_risk_delta} <span className="text-xs text-slate-500 font-normal">pts</span>
              </div>
              <p className="text-[11px] text-slate-500">Regional composite exposure</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-slate-500 font-semibold block">Additional Population at Risk</span>
              <div className="text-2xl font-extrabold text-sky-600 font-display">
                +{simResult.summary.affected_population_delta.toLocaleString()} <span className="text-xs text-slate-500 font-normal">people</span>
              </div>
              <p className="text-[11px] text-slate-500">Requires immediate evacuation</p>
            </div>
          </div>

          {/* Newly Vulnerable Habitations Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <span>Simulated High-Risk Shifts (Current vs. Simulated)</span>
              </h3>
            </div>

            <div className="space-y-3 text-xs">
              {simResult.simulatedHabitations.slice(0, 5).map((sh, idx) => {
                const base = baseHabitations[idx];
                const delta = sh.vulnerability_score - base.vulnerability_score;
                return (
                  <div key={sh.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900">{sh.name}</span>
                        <span className="text-[10px] text-slate-500">({sh.district})</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Base Classification: <strong className="text-slate-800">{base.classification}</strong> → Simulated: <strong className="text-rose-600">{sh.classification}</strong>
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="font-mono text-sm font-extrabold text-slate-900">
                        {base.vulnerability_score} → <span className="text-rose-600">{sh.vulnerability_score}</span>
                      </div>
                      {delta > 0 && <span className="text-[10px] text-rose-600 font-bold">+{delta} pts spike</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
