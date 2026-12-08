import React from 'react';
import {
  LayoutDashboard,
  Map,
  Home,
  Sliders,
  PlayCircle,
  Bot,
  Bell,
  Activity,
  FileText,
  History,
  Settings,
  Compass,
  BarChart2,
  ShieldAlert,
} from 'lucide-react';

export type NavTab =
  | 'command-center'
  | 'hazard-map'
  | 'habitations'
  | 'relocation-studio'
  | 'simulator'
  | 'region-explorer'
  | 'region-comparison'
  | 'disaster-management'
  | 'copilot'
  | 'alerts'
  | 'monitoring'
  | 'reports'
  | 'audit-log'
  | 'admin';

interface SidebarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  urgentHabitationCount: number;
  activeAlertCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  urgentHabitationCount,
  activeAlertCount,
}) => {
  const navItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: number; badgeColor?: string }[] = [
    { id: 'command-center', label: 'Command Center', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'hazard-map', label: 'Hazard Map & 3D Twin', icon: <Map className="w-4 h-4" /> },
    { id: 'habitations', label: 'Habitations Registry', icon: <Home className="w-4 h-4" />, badge: urgentHabitationCount, badgeColor: 'bg-rose-100 text-rose-700 border border-rose-200' },
    { id: 'relocation-studio', label: 'Relocation Studio', icon: <Sliders className="w-4 h-4" /> },
    { id: 'simulator', label: 'Scenario Simulator', icon: <PlayCircle className="w-4 h-4" /> },
    { id: 'region-explorer', label: 'Region Explorer', icon: <Compass className="w-4 h-4" /> },
    { id: 'region-comparison', label: 'Region Comparison', icon: <BarChart2 className="w-4 h-4" /> },
    { id: 'disaster-management', label: 'Disaster Management', icon: <ShieldAlert className="w-4 h-4 text-rose-600" /> },
    { id: 'copilot', label: 'AI Copilot Assistant', icon: <Bot className="w-4 h-4" /> },
    { id: 'alerts', label: 'Alert Center', icon: <Bell className="w-4 h-4" />, badge: activeAlertCount, badgeColor: 'bg-amber-100 text-amber-700 border border-amber-200' },
    { id: 'monitoring', label: 'Relocation Tracker', icon: <Activity className="w-4 h-4" /> },
    { id: 'reports', label: 'Official Reports', icon: <FileText className="w-4 h-4" /> },
    { id: 'audit-log', label: 'Decision Audit Log', icon: <History className="w-4 h-4" /> },
    { id: 'admin', label: 'Admin & Data Feeds', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 select-none shadow-sm">
      <div className="p-4 space-y-1 overflow-y-auto">
        <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Core Workflows
        </div>
        {navItems.slice(0, 7).map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-brand-50 text-brand-700 border border-brand-200 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center space-x-3">
                <span className={isActive ? 'text-brand-600' : 'text-slate-400'}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${item.badgeColor}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-4 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Intelligence & Operations
        </div>
        {navItems.slice(7).map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-brand-50 text-brand-700 border border-brand-200 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center space-x-3">
                <span className={isActive ? 'text-brand-600' : 'text-slate-400'}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${item.badgeColor}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-200 bg-slate-50">
        <div className="rounded-xl bg-white p-3 border border-slate-200 text-[11px] text-slate-500 space-y-1 shadow-sm">
          <div className="flex items-center justify-between font-semibold text-slate-800">
            <span>SIH26191 Platform</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-tight">
            Hazard Red Zones & Carrying Capacity Assessment Engine.
          </p>
        </div>
      </div>
    </aside>
  );
};
