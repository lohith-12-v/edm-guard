import React, { useState } from 'react';
import { RelocationSite, CarryingCapacityResult } from '../../types/geoguard';
import { evaluateCarryingCapacity, DEFAULT_PLANNING_ASSUMPTIONS, PlanningAssumptions } from '../../services/capacityEngine';
import { CheckCircle2, Sliders, ShieldAlert, Zap, Droplets, HeartPulse, GraduationCap } from 'lucide-react';

interface CapacityMeterProps {
  site: RelocationSite;
  incomingPopulation: number;
}

export const CapacityMeter: React.FC<CapacityMeterProps> = ({ site, incomingPopulation }) => {
  const [assumptions, setAssumptions] = useState<PlanningAssumptions>(DEFAULT_PLANNING_ASSUMPTIONS);
  const [showAssumptionEditor, setShowAssumptionEditor] = useState(false);

  const capacityResult: CarryingCapacityResult = evaluateCarryingCapacity(site, incomingPopulation, assumptions);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm font-sans">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 flex items-center space-x-2 font-display">
            <span>Carrying Capacity Assessment Engine</span>
          </h2>
          <p className="text-xs text-slate-500">
            Destination: <strong className="text-brand-700">{site.name}</strong> ({site.district})
          </p>
        </div>

        <button
          onClick={() => setShowAssumptionEditor(!showAssumptionEditor)}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition"
        >
          <Sliders className="w-3.5 h-3.5 text-brand-600" />
          <span>{showAssumptionEditor ? 'Hide Assumptions' : 'Edit Planning Standards'}</span>
        </button>
      </div>

      {/* Assumption Editor Drawer */}
      {showAssumptionEditor && (
        <div className="p-4 bg-slate-50 rounded-xl border border-brand-200 space-y-3 text-xs animate-in slide-in-from-top duration-150">
          <span className="font-bold text-brand-800 block">Configurable Planning Standards & Parameters</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-slate-700">
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Water Demand (LPD per person):</label>
              <input
                type="number"
                value={assumptions.water_lpd_per_person}
                onChange={(e) => setAssumptions({ ...assumptions, water_lpd_per_person: Number(e.target.value) })}
                className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-slate-900 font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Power Grid Demand (kW per person):</label>
              <input
                type="number"
                step="0.05"
                value={assumptions.power_kw_per_person}
                onChange={(e) => setAssumptions({ ...assumptions, power_kw_per_person: Number(e.target.value) })}
                className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-slate-900 font-mono"
              />
            </div>
          </div>
        </div>
      )}

      {/* Main Verdict Status Banner */}
      <div className={`p-4 rounded-xl border flex items-start space-x-3 ${
        capacityResult.is_exceeded
          ? 'bg-rose-50 border-rose-200 text-rose-900'
          : 'bg-emerald-50 border-emerald-200 text-emerald-900'
      }`}>
        {capacityResult.is_exceeded ? (
          <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
        ) : (
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
        )}
        <div className="space-y-1">
          <div className="font-extrabold text-sm flex items-center space-x-2">
            <span>{capacityResult.is_exceeded ? '⚠ Capacity Exceeded Warning' : '✓ Safe Carrying Capacity Verified'}</span>
            <span className="text-xs px-2 py-0.5 rounded bg-white border border-slate-200 font-mono text-slate-800">
              Utilization: {capacityResult.capacity_utilization_pct}%
            </span>
          </div>
          <p className="text-xs leading-relaxed">
            {capacityResult.is_exceeded
              ? `Site cannot absorb ${incomingPopulation.toLocaleString()} incoming residents without exceeding infrastructure capacity limits.`
              : `Site ${site.name} has sufficient physical land area and infrastructure buffer to support ${incomingPopulation.toLocaleString()} incoming residents safely.`}
          </p>
          {capacityResult.bottlenecks.length > 0 && (
            <div className="pt-2 border-t border-rose-200 text-xs font-semibold text-rose-800 space-y-1">
              <span>Identified Infrastructure Bottlenecks:</span>
              <ul className="list-disc list-inside space-y-0.5 font-normal">
                {capacityResult.bottlenecks.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Utilization & Per-Capita Gauges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        {/* Water */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-slate-700">
            <span className="flex items-center space-x-1.5 font-semibold">
              <Droplets className="w-4 h-4 text-sky-600" />
              <span>Water (LPD)</span>
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
              capacityResult.per_capita_analysis.water.status === 'Sufficient' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
            }`}>
              {capacityResult.per_capita_analysis.water.status}
            </span>
          </div>
          <div className="text-base font-extrabold text-slate-900 font-mono">
            {capacityResult.per_capita_analysis.water.required.toLocaleString()}{' '}
            <span className="text-xs text-slate-500 font-normal">/ {capacityResult.per_capita_analysis.water.available.toLocaleString()} LPD</span>
          </div>
        </div>

        {/* Power */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-slate-700">
            <span className="flex items-center space-x-1.5 font-semibold">
              <Zap className="w-4 h-4 text-amber-600" />
              <span>Power Grid</span>
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
              capacityResult.per_capita_analysis.power.status === 'Sufficient' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
            }`}>
              {capacityResult.per_capita_analysis.power.status}
            </span>
          </div>
          <div className="text-base font-extrabold text-slate-900 font-mono">
            {capacityResult.per_capita_analysis.power.required.toLocaleString()} kW{' '}
            <span className="text-xs text-slate-500 font-normal">/ {capacityResult.per_capita_analysis.power.available.toLocaleString()} kW</span>
          </div>
        </div>

        {/* Healthcare */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-slate-700">
            <span className="flex items-center space-x-1.5 font-semibold">
              <HeartPulse className="w-4 h-4 text-rose-600" />
              <span>Hospital Beds</span>
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
              capacityResult.per_capita_analysis.healthcare.status === 'Sufficient' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
            }`}>
              {capacityResult.per_capita_analysis.healthcare.status}
            </span>
          </div>
          <div className="text-base font-extrabold text-slate-900 font-mono">
            {capacityResult.per_capita_analysis.healthcare.required_beds}{' '}
            <span className="text-xs text-slate-500 font-normal">/ {capacityResult.per_capita_analysis.healthcare.available_beds} beds</span>
          </div>
        </div>

        {/* Schooling */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-slate-700">
            <span className="flex items-center space-x-1.5 font-semibold">
              <GraduationCap className="w-4 h-4 text-purple-600" />
              <span>School Seats</span>
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
              capacityResult.per_capita_analysis.schooling.status === 'Sufficient' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
            }`}>
              {capacityResult.per_capita_analysis.schooling.status}
            </span>
          </div>
          <div className="text-base font-extrabold text-slate-900 font-mono">
            {capacityResult.per_capita_analysis.schooling.required_seats}{' '}
            <span className="text-xs text-slate-500 font-normal">/ {capacityResult.per_capita_analysis.schooling.available_seats} seats</span>
          </div>
        </div>
      </div>
    </div>
  );
};
