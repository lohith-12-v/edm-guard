import { useState } from 'react';
import { User } from './types/auth';
import { getStoredUser, setStoredUser } from './services/authService';
import { filterByJurisdiction } from './services/permissions';
import { Habitation, RelocationSite, Alert } from './types/geoguard';
import { INITIAL_HABITATIONS, INITIAL_RELOCATION_SITES, INITIAL_ALERTS } from './data/demoData';

import { LoginScreen } from './components/auth/LoginScreen';
import { Header } from './components/common/Header';
import { Sidebar, NavTab } from './components/common/Sidebar';

import { CommandCenter } from './components/dashboard/CommandCenter';
import { MapWorkspace } from './components/map/MapWorkspace';
import { HabitationList } from './components/habitations/HabitationList';
import { RelocationStudio } from './components/studio/RelocationStudio';
import { ScenarioSimulator } from './components/simulator/ScenarioSimulator';
import { RegionExplorer } from './components/region/RegionExplorer';
import { RegionComparison } from './components/region/RegionComparison';
import { AICopilotPanel } from './components/copilot/AICopilotPanel';
import { RelocationTracker } from './components/monitoring/RelocationTracker';
import { ReportGenerator } from './components/reports/ReportGenerator';
import { DecisionLogView } from './components/audit/DecisionLogView';
import { DataSourcesAdmin } from './components/admin/DataSourcesAdmin';
import { DisasterManagementHub } from './components/disaster/DisasterManagementHub';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(getStoredUser());

  const [activeTab, setActiveTab] = useState<NavTab>('command-center');
  const [habitations] = useState<Habitation[]>(INITIAL_HABITATIONS);
  const [sites] = useState<RelocationSite[]>(INITIAL_RELOCATION_SITES);
  const [alerts] = useState<Alert[]>(INITIAL_ALERTS);

  const [selectedHabitationForStudio, setSelectedHabitationForStudio] = useState<Habitation>(habitations[0]);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);

  if (!currentUser) {
    return (
      <LoginScreen
        onLoginSuccess={(user) => {
          setStoredUser(user);
          setCurrentUser(user);
        }}
      />
    );
  }

  const handleLogout = () => {
    setStoredUser(null);
    setCurrentUser(null);
  };

  const handleSelectHabitationForStudio = (h: Habitation) => {
    setSelectedHabitationForStudio(h);
    setActiveTab('relocation-studio');
  };

  const handleRunVizagDemo = () => {
    const vizagHab = habitations.find((h) => h.id === 'HAB-AP-001') || habitations[0];
    setSelectedHabitationForStudio(vizagHab);
    setActiveTab('relocation-studio');
  };

  // Scope habitations/sites by user jurisdiction
  const scopedHabitations = filterByJurisdiction(currentUser, habitations);
  const scopedSites = filterByJurisdiction(currentUser, sites);

  const urgentCount = scopedHabitations.filter((h) => h.priority === 'P1').length;
  const activeAlertCount = alerts.filter((a) => !a.resolved).length;

  return (
    <div className="flex flex-col h-screen w-screen bg-[#f4f6fc] text-slate-900 overflow-hidden font-sans">
      {/* Global Top Header */}
      <Header
        user={currentUser}
        onLogout={handleLogout}
        alerts={alerts}
        onOpenCopilot={() => setIsCopilotOpen(true)}
        onRunVizagDemo={handleRunVizagDemo}
        onNavigateToTab={setActiveTab}
      />

      {/* Main Workspace Layout */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={(tab) => {
            if (tab === 'copilot') {
              setIsCopilotOpen(true);
            } else {
              setActiveTab(tab);
            }
          }}
          urgentHabitationCount={urgentCount}
          activeAlertCount={activeAlertCount}
        />

        {/* Primary Single Scroll Container per Screen */}
        <main className="flex-1 overflow-y-auto min-h-0 bg-[#f4f6fc] relative">
          {activeTab === 'command-center' && (
            <CommandCenter
              user={currentUser}
              habitations={scopedHabitations}
              sites={scopedSites}
              alerts={alerts}
              onSelectHabitationForStudio={handleSelectHabitationForStudio}
              onNavigateToTab={setActiveTab}
              onRunVizagDemo={handleRunVizagDemo}
            />
          )}

          {activeTab === 'hazard-map' && (
            <MapWorkspace
              habitations={scopedHabitations}
              sites={scopedSites}
              selectedHabitationForStudio={selectedHabitationForStudio}
              onSelectHabitationForStudio={handleSelectHabitationForStudio}
            />
          )}

          {activeTab === 'habitations' && (
            <HabitationList
              habitations={scopedHabitations}
              onSelectHabitationForStudio={handleSelectHabitationForStudio}
            />
          )}

          {activeTab === 'relocation-studio' && (
            <RelocationStudio
              currentRole={currentUser.role}
              habitations={scopedHabitations}
              sites={scopedSites}
              selectedHabitation={selectedHabitationForStudio}
              onSelectHabitation={setSelectedHabitationForStudio}
              onNavigateToTab={setActiveTab}
            />
          )}

          {activeTab === 'simulator' && (
            <ScenarioSimulator
              baseHabitations={scopedHabitations}
              baseSites={scopedSites}
            />
          )}

          {activeTab === 'region-explorer' && (
            <RegionExplorer
              habitations={habitations}
              sites={sites}
              onSelectHabitationForStudio={handleSelectHabitationForStudio}
            />
          )}

          {activeTab === 'region-comparison' && (
            <RegionComparison
              habitations={habitations}
              sites={sites}
            />
          )}

          {activeTab === 'disaster-management' && (
            <DisasterManagementHub
              habitations={scopedHabitations}
              onSelectHabitationForStudio={handleSelectHabitationForStudio}
            />
          )}

          {activeTab === 'alerts' && (
            <div className="p-6 space-y-4 bg-[#f4f6fc] min-h-full">
              <h1 className="text-xl font-bold text-slate-900 font-display">Active Alert Center</h1>
              <div className="space-y-3">
                {alerts.map((a) => (
                  <div key={a.id} className="p-4 bg-white border border-slate-200 shadow-sm rounded-xl space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-amber-800 text-sm">{a.title}</span>
                      <span className="text-xs text-slate-500">{a.created_at}</span>
                    </div>
                    <p className="text-xs text-slate-600">{a.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'monitoring' && (
            <RelocationTracker habitations={scopedHabitations} sites={scopedSites} />
          )}

          {activeTab === 'reports' && (
            <ReportGenerator
              currentRole={currentUser.role}
              habitations={scopedHabitations}
              sites={scopedSites}
            />
          )}

          {activeTab === 'audit-log' && <DecisionLogView />}

          {activeTab === 'admin' && <DataSourcesAdmin />}
        </main>

        {/* AI Copilot Side Drawer */}
        <AICopilotPanel
          habitations={scopedHabitations}
          sites={scopedSites}
          isOpen={isCopilotOpen}
          onClose={() => setIsCopilotOpen(false)}
          onGISAction={(action) => {
            if (action.type === 'FOCUS_HABITATION' || action.type === 'FILTER_RIVER' || action.type === 'FILTER_URGENT') {
              setActiveTab('hazard-map');
            }
          }}
        />
      </div>
    </div>
  );
}
