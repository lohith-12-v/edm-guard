import React, { useState } from 'react';
import { BaseHazardEvent, Habitation } from '../../../types/geoguard';
import { HazardSeverityBadge } from '../common/HazardSeverityBadge';
import { HazardTimeline } from '../common/HazardTimeline';
import { AffectedHabitationsPanel } from '../common/AffectedHabitationsPanel';
import {
  ShieldAlert,
  Activity,
  Users,
  MapPin,
  ExternalLink,
  Layers,
  Globe,
} from 'lucide-react';

interface DisasterOverviewProps {
  events: BaseHazardEvent[];
  habitations: Habitation[];
  onSelectHabitationForStudio: (h: Habitation) => void;
  onNavigateToSubTab: (tab: 'earthquakes' | 'landslides' | 'floods' | 'cyclones') => void;
}

export const DisasterOverview: React.FC<DisasterOverviewProps> = ({
  events,
  habitations,
  onSelectHabitationForStudio,
  onNavigateToSubTab,
}) => {
  const [selectedEvent, setSelectedEvent] = useState<BaseHazardEvent>(events[0] || null);
  const typeFilter = 'all';
  const [jurisdictionFilter, setJurisdictionFilter] = useState<string>('all');
  const [activeLayers, setActiveLayers] = useState<Record<string, boolean>>({
    earthquake: true,
    landslide: true,
    flood: true,
    heavy_rainfall: true,
    cyclone: true,
  });

  const toggleLayer = (type: string) => {
    setActiveLayers((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  const filteredEvents = events.filter((e) => {
    const matchesType = typeFilter === 'all' || e.hazard_type === typeFilter;
    const matchesJurisdiction =
      jurisdictionFilter === 'all' ||
      e.region.state === jurisdictionFilter ||
      e.region.district === jurisdictionFilter;
    const matchesLayer = activeLayers[e.hazard_type] !== false;
    return matchesType && matchesJurisdiction && matchesLayer;
  });

  const sortedEvents = [...filteredEvents].sort((a, b) => b.severity_score - a.severity_score);

  const activeCount = events.filter((e) => e.status === 'active').length;
  const criticalCount = events.filter((e) => e.severity_score >= 85).length;
  const affectedHabCount = new Set(events.flatMap((e) => e.affected_habitation_ids)).size;

  const countByType = {
    earthquake: events.filter((e) => e.hazard_type === 'earthquake').length,
    landslide: events.filter((e) => e.hazard_type === 'landslide').length,
    flood: events.filter((e) => e.hazard_type === 'flood' || e.hazard_type === 'heavy_rainfall').length,
    cyclone: events.filter((e) => e.hazard_type === 'cyclone').length,
  };

  return (
    <div className="space-y-6">
      {/* Top Situation Room Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Total Active Hazard Vectors</span>
            <Activity className="w-4 h-4 text-brand-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-display">{events.length}</div>
          <p className="text-[11px] text-emerald-600 font-semibold">{activeCount} Currently Monitored</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Critical Threats (85+)</span>
            <ShieldAlert className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-extrabold text-rose-700 font-display">{criticalCount}</div>
          <p className="text-[11px] text-rose-600 font-semibold">Immediate Action Required</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Habitations Flagged</span>
            <Users className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-display">{affectedHabCount}</div>
          <p className="text-[11px] text-slate-500">Cross-referenced with Registry</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Jurisdiction Scope</span>
            <Globe className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-xs font-bold text-slate-800 pt-1">National & State Command</div>
          <p className="text-[10px] text-slate-400">SIH26191 Centralized Control</p>
        </div>
      </div>

      {/* Multi-Hazard Layer Toggle Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2 font-bold text-slate-800">
          <Layers className="w-4 h-4 text-brand-600" />
          <span>Multi-Hazard Map Layer Toggles:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: 'earthquake', label: `Earthquakes (${countByType.earthquake})`, color: 'text-amber-700 bg-amber-50 border-amber-200' },
            { key: 'landslide', label: `Landslides (${countByType.landslide})`, color: 'text-amber-900 bg-amber-100 border-amber-300' },
            { key: 'flood', label: `Floods & Rain (${countByType.flood})`, color: 'text-sky-700 bg-sky-50 border-sky-200' },
            { key: 'cyclone', label: `Cyclones (${countByType.cyclone})`, color: 'text-purple-700 bg-purple-50 border-purple-200' },
          ].map((lyr) => {
            const isActive = activeLayers[lyr.key] !== false;
            return (
              <button
                key={lyr.key}
                onClick={() => toggleLayer(lyr.key)}
                className={`px-3 py-1 rounded-lg font-bold border transition cursor-pointer ${
                  isActive ? lyr.color : 'bg-slate-100 text-slate-400 border-slate-200 line-through opacity-60'
                }`}
              >
                {lyr.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Timeline */}
      <HazardTimeline
        events={sortedEvents}
        selectedEventId={selectedEvent?.id}
        onSelectEvent={setSelectedEvent}
      />

      {/* Main Grid: Left Unified Chronological Feed, Right Selected Inspection */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Chronological Active Hazards Feed */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Unified Cross-Hazard Incident Feed</h3>
              <p className="text-[11px] text-slate-500">Sorted by GeoGuard Severity Index (0 - 100)</p>
            </div>

            {/* Jurisdiction Roll-up Selector */}
            <div className="flex items-center space-x-2 text-xs">
              <span className="text-slate-500 font-semibold">Scope:</span>
              <select
                value={jurisdictionFilter}
                onChange={(e) => setJurisdictionFilter(e.target.value)}
                className="px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 font-semibold text-slate-700 text-xs"
              >
                <option value="all">All India (National)</option>
                <option value="Andhra Pradesh">Andhra Pradesh</option>
                <option value="Visakhapatnam">Visakhapatnam District</option>
                <option value="Uttarakhand">Uttarakhand</option>
                <option value="Kerala">Kerala</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {sortedEvents.map((evt) => {
              const isSelected = selectedEvent?.id === evt.id;
              return (
                <div
                  key={evt.id}
                  onClick={() => setSelectedEvent(evt)}
                  className={`p-4 rounded-xl border transition cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-brand-50/70 border-brand-400 shadow-sm ring-2 ring-brand-400/20'
                      : 'bg-white hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand-700 bg-brand-100 px-2 py-0.5 rounded">
                        {evt.hazard_type.replace('_', ' ')}
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 leading-tight pt-1">{evt.title}</h4>
                    </div>
                    <HazardSeverityBadge score={evt.severity_score} label={evt.severity_label} />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 pt-2">
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {evt.region.district}, {evt.region.state}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400">{evt.detected_at}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Incident Inspection & Relocation Studio Handoff */}
        <div className="lg:col-span-5 space-y-6">
          {selectedEvent && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-start">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Selected Incident Inspection</span>
                  <h3 className="text-sm font-bold text-slate-900 leading-tight">{selectedEvent.title}</h3>
                </div>
                <button
                  onClick={() => {
                    const tabMap: Record<string, 'earthquakes' | 'landslides' | 'floods' | 'cyclones'> = {
                      earthquake: 'earthquakes',
                      landslide: 'landslides',
                      flood: 'floods',
                      heavy_rainfall: 'floods',
                      cyclone: 'cyclones',
                    };
                    onNavigateToSubTab(tabMap[selectedEvent.hazard_type] || 'earthquakes');
                  }}
                  className="text-[11px] text-brand-600 font-bold flex items-center space-x-1 hover:underline shrink-0"
                >
                  <span>Open Console</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-0.5">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">GeoGuard Index</span>
                  <div className="font-bold text-slate-900">{selectedEvent.severity_score}/100</div>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-0.5">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Provenance</span>
                  <div className="font-bold text-slate-900 truncate">{selectedEvent.data_provenance}</div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                <span className="text-[10px] font-bold uppercase text-slate-500">Raw Parameter Output</span>
                <pre className="text-[11px] text-slate-700 font-mono overflow-x-auto whitespace-pre-wrap max-h-36">
                  {JSON.stringify(selectedEvent.type_specific_data, null, 2)}
                </pre>
              </div>
            </div>
          )}

          {selectedEvent && (
            <AffectedHabitationsPanel
              hazardEvent={selectedEvent}
              habitations={habitations}
              onOpenRelocationStudio={onSelectHabitationForStudio}
            />
          )}
        </div>
      </div>
    </div>
  );
};
