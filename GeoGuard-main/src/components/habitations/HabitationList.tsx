import React, { useState } from 'react';
import { Habitation } from '../../types/geoguard';
import { Search, ChevronRight } from 'lucide-react';
import { HabitationProfile } from './HabitationProfile';

interface HabitationListProps {
  habitations: Habitation[];
  onSelectHabitationForStudio: (h: Habitation) => void;
}

export const HabitationList: React.FC<HabitationListProps> = ({
  habitations,
  onSelectHabitationForStudio,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [districtFilter, setDistrictFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [selectedProfile, setSelectedProfile] = useState<Habitation | null>(null);

  const districts = Array.from(new Set(habitations.map(h => h.district)));

  const filtered = habitations.filter(h => {
    const matchesSearch = h.name.toLowerCase().includes(searchTerm.toLowerCase()) || h.district.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDistrict = districtFilter === 'All' || h.district === districtFilter;
    const matchesPriority = priorityFilter === 'All' || h.priority === priorityFilter;
    return matchesSearch && matchesDistrict && matchesPriority;
  });

  return (
    <div className="p-6 space-y-6 bg-[#f4f6fc] min-h-full overflow-y-auto">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight">
            Vulnerable Habitations Registry
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Search and inspect hazard exposure, vulnerability index sub-scores, and AI relocation recommendations.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search village or district..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-500 shadow-sm"
            />
          </div>

          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="bg-white text-slate-700 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none shadow-sm font-medium"
          >
            <option value="All">All Districts</option>
            {districts.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-white text-slate-700 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none shadow-sm font-medium"
          >
            <option value="All">All Priorities</option>
            <option value="P1">P1 Urgent Relocation</option>
            <option value="P2">P2 Planned Relocation</option>
            <option value="P3">P3 Mitigation Req.</option>
          </select>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Habitation Name</th>
                <th className="py-3.5 px-4">District / State</th>
                <th className="py-3.5 px-4">Population</th>
                <th className="py-3.5 px-4">Terrain Type</th>
                <th className="py-3.5 px-4">Vulnerability Score</th>
                <th className="py-3.5 px-4">Classification</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((h) => (
                <tr
                  key={h.id}
                  onClick={() => setSelectedProfile(h)}
                  className="hover:bg-slate-50 transition cursor-pointer group"
                >
                  <td className="py-3.5 px-4 font-bold text-slate-900 flex items-center space-x-2">
                    <span>{h.name}</span>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="text-slate-800 font-medium">{h.district}</span>, <span className="text-slate-500">{h.state}</span>
                  </td>

                  <td className="py-3.5 px-4 font-mono font-semibold text-slate-800">
                    {h.population.toLocaleString()} <span className="text-[10px] text-slate-500 font-normal">({h.households} hh)</span>
                  </td>

                  <td className="py-3.5 px-4 text-slate-600">
                    {h.terrain}
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="flex items-center space-x-2">
                      <span className={`font-extrabold font-display ${h.vulnerability_score >= 85 ? 'text-rose-600' : 'text-amber-600'}`}>
                        {h.vulnerability_score}/100
                      </span>
                      <div className="w-16 bg-slate-200 rounded-full h-1.5 overflow-hidden hidden sm:block">
                        <div
                          className="bg-gradient-to-r from-amber-500 to-rose-500 h-full rounded-full"
                          style={{ width: `${h.vulnerability_score}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      h.priority === 'P1' ? 'bg-rose-100 text-rose-700 border border-rose-200' :
                      h.priority === 'P2' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                      'bg-sky-100 text-sky-700 border border-sky-200'
                    }`}>
                      {h.priority} {h.classification}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectHabitationForStudio(h);
                        }}
                        className="px-2.5 py-1 rounded bg-brand-50 hover:bg-brand-600 text-brand-700 hover:text-white border border-brand-200 text-[11px] font-semibold transition shadow-sm"
                      >
                        Assess Options
                      </button>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Profile Modal */}
      {selectedProfile && (
        <HabitationProfile
          habitation={selectedProfile}
          onClose={() => setSelectedProfile(null)}
          onSelectHabitationForStudio={onSelectHabitationForStudio}
        />
      )}
    </div>
  );
};
