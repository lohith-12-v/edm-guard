import React, { useState, useRef, useEffect } from 'react';
import { User } from '../../types/auth';
import { Alert } from '../../types/geoguard';
import { Shield, Bell, Bot, LogOut, PlayCircle, AlertTriangle, ExternalLink } from 'lucide-react';
import { ProvenanceBadge } from './ProvenanceBadge';

interface HeaderProps {
  user: User;
  onLogout: () => void;
  alerts: Alert[];
  onOpenCopilot: () => void;
  onRunVizagDemo: () => void;
  onNavigateToTab: (tab: any) => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  onLogout,
  alerts,
  onOpenCopilot,
  onRunVizagDemo,
  onNavigateToTab,
}) => {
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const [readAlertIds, setReadAlertIds] = useState<string[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadAlerts = alerts.filter((a) => !a.resolved && !readAlertIds.includes(a.id));

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsAlertsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAllRead = () => {
    setReadAlertIds(alerts.map((a) => a.id));
  };

  const handleAlertClick = (alert: Alert) => {
    if (!readAlertIds.includes(alert.id)) {
      setReadAlertIds((prev) => [...prev, alert.id]);
    }
    setIsAlertsOpen(false);
    onNavigateToTab('alerts');
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-40 shadow-sm backdrop-blur-md">
      {/* Left: Branding & Tagline */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-sky-500 flex items-center justify-center text-white shadow-lg shadow-brand-500/20">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-display font-extrabold text-xl tracking-tight text-slate-900">GeoGuard</span>
              <span className="text-xs px-2 py-0.5 rounded bg-brand-50 text-brand-700 font-semibold border border-brand-200">
                SIH26191
              </span>
            </div>
            <p className="text-xs text-slate-500 flex items-center space-x-2">
              <span>MHA Decision Support System</span>
              <span className="text-slate-300">•</span>
              <span className="text-slate-700 font-medium">{user.portalTitle}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Center: Provenance Badge & Demo Mode Trigger */}
      <div className="hidden lg:flex items-center space-x-3">
        <button
          onClick={onRunVizagDemo}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold transition shadow-sm cursor-pointer"
        >
          <PlayCircle className="w-4 h-4 text-emerald-600 animate-pulse" />
          <span>Run Vizag Demo Scenario</span>
        </button>

        <ProvenanceBadge tag="Simulated / Demo Data" />
      </div>

      {/* Right: User Profile, Notification Bell & Copilot */}
      <div className="flex items-center space-x-3">
        {/* AI Copilot Button */}
        <button
          onClick={onOpenCopilot}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-brand-600 to-sky-600 hover:from-brand-500 hover:to-sky-500 text-white text-xs font-semibold shadow transition active:scale-95 cursor-pointer"
        >
          <Bot className="w-4 h-4 text-sky-200" />
          <span className="hidden sm:inline">AI Copilot</span>
        </button>

        {/* Notification Bell with Functional Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsAlertsOpen(!isAlertsOpen)}
            title="View Active Notifications"
            className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadAlerts.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {unreadAlerts.length}
              </span>
            )}
          </button>

          {/* Active Notifications Dropdown */}
          {isAlertsOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150 text-xs">
              <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span className="font-bold text-slate-900">Active Hazard Notifications</span>
                </div>
                {unreadAlerts.length > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[10px] font-bold text-brand-600 hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {alerts.length === 0 ? (
                  <div className="p-6 text-center text-slate-500 text-xs">No active alerts.</div>
                ) : (
                  alerts.map((alert) => {
                    const isUnread = !readAlertIds.includes(alert.id) && !alert.resolved;
                    return (
                      <div
                        key={alert.id}
                        onClick={() => handleAlertClick(alert)}
                        className={`p-3.5 hover:bg-slate-50 transition cursor-pointer space-y-1 ${
                          isUnread ? 'bg-amber-50/60 font-semibold' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 text-xs">{alert.title}</span>
                          <span className="text-[10px] text-slate-400 font-mono">{alert.created_at}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-snug line-clamp-2">
                          {alert.message}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="p-2.5 bg-slate-50 border-t border-slate-200 text-center">
                <button
                  onClick={() => {
                    setIsAlertsOpen(false);
                    onNavigateToTab('alerts');
                  }}
                  className="text-xs font-bold text-brand-600 hover:underline flex items-center justify-center space-x-1 mx-auto"
                >
                  <span>View All Alerts Feed</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Authenticated User Profile */}
        <div className="flex items-center space-x-3 border-l border-slate-200 pl-3">
          <div className="text-right hidden sm:block">
            <span className="font-bold text-xs text-slate-900 block">{user.name}</span>
            <span className="text-[10px] text-brand-600 font-semibold block">{user.jurisdiction}</span>
          </div>

          <button
            onClick={onLogout}
            title="Sign Out"
            className="w-9 h-9 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 flex items-center justify-center transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
