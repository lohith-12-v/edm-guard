import React, { useState } from 'react';
import { Habitation, BaseHazardEvent } from '../../types/geoguard';
import { INITIAL_HAZARD_EVENTS } from '../../data/hazardData';
import { DisasterOverview } from './overview/DisasterOverview';
import { EarthquakeIntelligenceCenter } from './earthquake/EarthquakeIntelligenceCenter';
import { FloodIntelligenceCenter } from './flood/FloodIntelligenceCenter';
import { LandslideIntelligenceCenter } from './landslide/LandslideIntelligenceCenter';
import { CycloneIntelligenceCenter } from './cyclone/CycloneIntelligenceCenter';
import { ProvenanceBadge } from '../common/ProvenanceBadge';
import {
  ShieldAlert,
  Activity,
  CloudRain,
  Mountain,
  Wind,
  Radio,
} from 'lucide-react';

export type DisasterSubTab = 'overview' | 'earthquakes' | 'landslides' | 'floods' | 'cyclones';

interface DisasterManagementHubProps {
  habitations: Habitation[];
  onSelectHabitationForStudio: (h: Habitation) => void;
}

export const DisasterManagementHub: React.FC<DisasterManagementHubProps> = ({
  habitations,
  onSelectHabitationForStudio,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<DisasterSubTab>('overview');
  const [hazardEvents] = useState<BaseHazardEvent[]>(INITIAL_HAZARD_EVENTS);

  const navTabs: { id: DisasterSubTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Cross-Hazard Overview', icon: <Radio className="w-4 h-4" /> },
    { id: 'earthquakes', label: 'Earthquakes (3D Twin)', icon: <Activity className="w-4 h-4 text-amber-600" /> },
    { id: 'landslides', label: 'Landslides & Slope Risk', icon: <Mountain className="w-4 h-4 text-amber-700" /> },
    { id: 'floods', label: 'Floods & Heavy Rain', icon: <CloudRain className="w-4 h-4 text-sky-600" /> },
    { id: 'cyclones', label: 'Cyclones & Storm Surge', icon: <Wind className="w-4 h-4 text-purple-600" /> },
  ];

  return (
    <div className="p-6 space-y-6 bg-[#f4f6fc] min-h-full overflow-y-auto">
      {/* Module Header Bar */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight flex items-center space-x-2">
              <ShieldAlert className="w-7 h-7 text-rose-600" />
              <span>Hazard Intelligence Center & Disaster Management</span>
            </h1>
            <ProvenanceBadge tag="Simulated / Demo Data" />
          </div>
          <p className="text-slate-500 text-xs mt-1">
            Real-time hazard monitoring, cross-hazard early warning, 3D seismological visualizers, and direct resettlement handoff engine (SIH26191).
          </p>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex items-center space-x-1 bg-slate-100 p-1.5 rounded-xl border border-slate-200 overflow-x-auto shrink-0">
          {navTabs.map((t) => {
            const isActive = activeSubTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveSubTab(t.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-white text-brand-700 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <span>{t.icon}</span>
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Tab View Router */}
      {activeSubTab === 'overview' && (
        <DisasterOverview
          events={hazardEvents}
          habitations={habitations}
          onSelectHabitationForStudio={onSelectHabitationForStudio}
          onNavigateToSubTab={setActiveSubTab}
        />
      )}

      {activeSubTab === 'earthquakes' && (
        <EarthquakeIntelligenceCenter
          habitations={habitations}
          onSelectHabitationForStudio={onSelectHabitationForStudio}
        />
      )}

      {activeSubTab === 'landslides' && (
        <LandslideIntelligenceCenter
          habitations={habitations}
          onSelectHabitationForStudio={onSelectHabitationForStudio}
        />
      )}

      {activeSubTab === 'floods' && (
        <FloodIntelligenceCenter
          habitations={habitations}
          onSelectHabitationForStudio={onSelectHabitationForStudio}
        />
      )}

      {activeSubTab === 'cyclones' && (
        <CycloneIntelligenceCenter
          habitations={habitations}
          onSelectHabitationForStudio={onSelectHabitationForStudio}
        />
      )}
    </div>
  );
};
