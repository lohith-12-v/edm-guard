import React, { useState } from 'react';
import { Habitation, RelocationSite } from '../../types/geoguard';
import { ProvenanceBadge } from '../common/ProvenanceBadge';

interface RegionComparisonProps {
  habitations: Habitation[];
  sites: RelocationSite[];
}

export const RegionComparison: React.FC<RegionComparisonProps> = ({ habitations, sites }) => {
  const allDistricts = Array.from(new Set(habitations.map((h) => h.district)));

  const [selectedDistricts, setSelectedDistricts] = useState<string[]>([
    'Visakhapatnam',
    'Wayanad',
    'Majuli',
  ]);

  const toggleDistrict = (dist: string) => {
    if (selectedDistricts.includes(dist)) {
      if (selectedDistricts.length > 1) {
        setSelectedDistricts(selectedDistricts.filter((d) => d !== dist));
      }
    } else {
      if (selectedDistricts.length < 4) {
        setSelectedDistricts([...selectedDistricts, dist]);
      }
    }
  };

  const comparisonData = selectedDistricts.map((dist) => {
    const distHabs = habitations.filter((h) => h.district === dist);
    const distSites = sites.filter((s) => s.district === dist);

    const urgentCount = distHabs.filter((h) => h.classification === 'Urgent Relocation').length;
    const avgRisk = Math.round(
      distHabs.reduce((acc, h) => acc + h.vulnerability_score, 0) / Math.max(1, distHabs.length)
    );
    const totalPop = distHabs.reduce((acc, h) => acc + h.population, 0);
    const totalCap = distSites.reduce((acc, s) => acc + s.max_safe_capacity, 0);

    return {
      district: dist,
      habitationsCount: distHabs.length,
      urgentCount,
      avgRisk,
      totalPop,
      totalCap,
    };
  });

  return (
    <div className="p-6 space-y-6 bg-[#f4f6fc] min-h-full overflow-y-auto font-sans">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight">
              Cross-Region Multi-District Comparison
            </h1>
            <ProvenanceBadge tag="Simulated / Demo Data" />
          </div>
          <p className="text-slate-500 text-xs mt-1">
            Compare risk levels, P1 red zone counts, population vulnerability, and available relocation carrying capacity side-by-side across 2 to 4 districts.
          </p>
        </div>

        {/* District Chips Selection */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 font-bold uppercase text-[10px]">Select Regions:</span>
          {allDistricts.map((dist) => {
            const isSelected = selectedDistricts.includes(dist);
            return (
              <button
                key={dist}
                onClick={() => toggleDistrict(dist)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-brand-600 text-white shadow'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {dist}
              </button>
            );
          })}
        </div>
      </div>

      {/* Side-by-Side Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {comparisonData.map((d) => (
          <div
            key={d.district}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 flex flex-col justify-between"
          >
            <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
              <h2 className="font-extrabold text-lg text-slate-900 font-display">{d.district}</h2>
              <span className="px-2 py-0.5 rounded bg-brand-50 text-brand-700 text-xs font-bold border border-brand-200">
                {d.habitationsCount} Villages
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-600">Avg Vulnerability Score:</span>
                <strong className="text-rose-600 font-extrabold text-sm">{d.avgRisk}/100</strong>
              </div>

              <div className="flex justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-600">P1 Urgent Red Zones:</span>
                <strong className="text-slate-900 font-bold">{d.urgentCount} Habitations</strong>
              </div>

              <div className="flex justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-600">Total Population at Risk:</span>
                <strong className="text-slate-900 font-bold">{d.totalPop.toLocaleString()}</strong>
              </div>

              <div className="flex justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                <span className="text-emerald-900 font-medium">Safe Destination Capacity:</span>
                <strong className="text-emerald-700 font-extrabold">{d.totalCap.toLocaleString()}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
