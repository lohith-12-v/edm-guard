import React, { useState } from 'react';
import { Habitation, RelocationSite, Alert } from '../../types/geoguard';
import { User } from '../../types/auth';
import { ShieldAlert, Home, Activity, CheckCircle2, ArrowRight, AlertTriangle, Sparkles, PlayCircle, Box } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ProvenanceBadge } from '../common/ProvenanceBadge';

interface CommandCenterProps {
  user: User;
  habitations: Habitation[];
  sites: RelocationSite[];
  alerts: Alert[];
  onSelectHabitationForStudio: (h: Habitation) => void;
  onNavigateToTab: (tab: any) => void;
  onRunVizagDemo: () => void;
}

export const CommandCenter: React.FC<CommandCenterProps> = ({
  user,
  habitations,
  sites,
  alerts,
  onSelectHabitationForStudio,
  onNavigateToTab,
  onRunVizagDemo,
}) => {
  const [selectedStateFilter, setSelectedStateFilter] = useState<'All' | 'Andhra Pradesh' | 'Kerala' | 'Assam'>('Andhra Pradesh');

  const filteredHabitations = habitations.filter(h => {
    if (selectedStateFilter === 'All') return true;
    return h.state === selectedStateFilter;
  });

  const urgentCount = filteredHabitations.filter(h => h.classification === 'Urgent Relocation').length;
  const plannedCount = filteredHabitations.filter(h => h.classification === 'Planned Relocation').length;
  const mitigationCount = filteredHabitations.filter(h => h.classification === 'Mitigation Required').length;
  const monitorCount = filteredHabitations.filter(h => h.classification === 'Monitor').length;

  const urgentPop = filteredHabitations
    .filter(h => h.classification === 'Urgent Relocation')
    .reduce((acc, h) => acc + h.population, 0);

  const chartData = [
    { name: 'P1 Urgent Relocation', count: urgentCount, color: '#ef4444' },
    { name: 'P2 Planned Relocation', count: plannedCount, color: '#f59e0b' },
    { name: 'P3 Mitigation Req.', count: mitigationCount, color: '#0284c7' },
    { name: 'P4 Safe / Monitor', count: monitorCount, color: '#10b981' },
  ];

  return (
    <div className="p-6 space-y-6 bg-[#f4f6fc] min-h-full overflow-y-auto font-sans">
      {/* Top Welcome Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight">
              {user.portalTitle}
            </h1>
            <ProvenanceBadge tag="Simulated / Demo Data" />
          </div>
          <p className="text-slate-500 text-xs mt-1 max-w-3xl leading-relaxed">
            Logged in as <strong className="text-slate-900 font-bold">{user.name}</strong> ({user.roleTitle}) — Jurisdiction: <strong className="text-brand-600 font-semibold">{user.jurisdiction}</strong>.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onNavigateToTab('hazard-map')}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow transition"
          >
            <Box className="w-4 h-4 text-sky-200" />
            <span>Launch 3D Three.js Digital Twin</span>
          </button>

          <button
            onClick={onRunVizagDemo}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition"
          >
            <PlayCircle className="w-4 h-4 text-white animate-pulse" />
            <span>Run Vizag Flagship Demo</span>
          </button>

          {/* State Filter Pills */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1.5 rounded-xl border border-slate-200 text-xs">
            {(['All', 'Andhra Pradesh', 'Kerala', 'Assam'] as const).map(state => (
              <button
                key={state}
                onClick={() => setSelectedStateFilter(state)}
                className={`px-3 py-1 rounded-lg font-semibold transition ${
                  selectedStateFilter === state
                    ? 'bg-brand-600 text-white shadow'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {state === 'All' ? 'All India' : state === 'Andhra Pradesh' ? 'AP (Vizag)' : state}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Monitored Habitations</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 flex items-center justify-center text-sky-600 border border-sky-200">
              <Home className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-display">
            {filteredHabitations.length} <span className="text-xs text-slate-500 font-normal">Villages</span>
          </div>
          <p className="text-[11px] text-slate-500">Total population: {filteredHabitations.reduce((a, b) => a + b.population, 0).toLocaleString()}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-rose-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-600 uppercase tracking-wider">Red Zones (P1 Urgent)</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600 border border-rose-200">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-rose-600 font-display">
            {urgentCount} <span className="text-xs text-rose-500 font-normal">Habitations</span>
          </div>
          <p className="text-[11px] text-slate-500">Population at risk: <strong className="text-slate-900">{urgentPop.toLocaleString()}</strong></p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Relocation Sites Ready</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-200">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 font-display">
            {sites.filter(s => s.status === 'Ready').length} <span className="text-xs text-slate-500 font-normal">/ {sites.length} Sites</span>
          </div>
          <p className="text-[11px] text-slate-500">Safe capacity: {sites.reduce((a, b) => a + b.max_safe_capacity, 0).toLocaleString()}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active System Alerts</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 border border-amber-200">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-amber-600 font-display">
            {alerts.filter(a => !a.resolved).length} <span className="text-xs text-slate-500 font-normal">Unresolved</span>
          </div>
          <p className="text-[11px] text-slate-500">Critical hazard & capacity triggers</p>
        </div>
      </div>

      {/* Grid: Charts & Action Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Risk Chart */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-brand-600" />
                  <span>Regional Habitation Risk Breakdown ({selectedStateFilter})</span>
                </h2>
                <p className="text-[11px] text-slate-500">Categorized by GeoGuard Composite Vulnerability Index</p>
              </div>
            </div>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20, top: 10, bottom: 10 }}>
                  <XAxis type="number" stroke="#64748b" fontSize={11} />
                  <YAxis type="category" dataKey="name" stroke="#475569" fontSize={11} width={130} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Urgent Action Habitations Table */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  <span>P1 Urgent Relocation Action Queue</span>
                </h2>
                <p className="text-[11px] text-slate-500">Habitations requiring immediate human sign-off and carrying capacity matching</p>
              </div>
              <button
                onClick={() => onNavigateToTab('habitations')}
                className="text-xs font-semibold text-brand-600 hover:underline flex items-center space-x-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {filteredHabitations
                .filter(h => h.priority === 'P1' || h.priority === 'P2')
                .slice(0, 4)
                .map((h) => (
                  <div
                    key={h.id}
                    className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-xs text-slate-900">{h.name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-rose-100 text-rose-700 border border-rose-200">
                          {h.priority} {h.classification}
                        </span>
                        <span className="text-[10px] text-slate-500">{h.district}, {h.state}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 line-clamp-1">{h.ai_rationale}</p>
                    </div>

                    <button
                      onClick={() => onSelectHabitationForStudio(h)}
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold flex items-center space-x-1 shadow transition"
                    >
                      <span>Assess Relocation</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Right Col: Active Alerts & System Integrity */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Live Hazard Alerts</span>
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-700 border border-rose-200">
                {alerts.filter(a => !a.resolved).length} Active
              </span>
            </div>

            <div className="space-y-3">
              {alerts.slice(0, 4).map((alert) => (
                <div key={alert.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-800">{alert.title}</span>
                    <span className="text-[10px] text-slate-500">{alert.created_at}</span>
                  </div>
                  <p className="text-[11px] text-slate-600">{alert.message}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-brand-50 to-sky-50 p-5 rounded-2xl border border-brand-200 space-y-3 shadow-sm">
            <div className="flex items-center space-x-2 text-brand-800 font-bold text-xs">
              <Sparkles className="w-4 h-4 text-sky-600 animate-spin" />
              <span>Human-In-The-Loop Sign-off Engine</span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              GeoGuard provides explainable AI recommendations, but final relocation decisions require human sign-off by a District Collector or SDMA authority.
            </p>
            <button
              onClick={() => onNavigateToTab('relocation-studio')}
              className="w-full py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs transition shadow"
            >
              Open Relocation Studio Workspace
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
