import React from 'react';
import { ProvenanceBadge } from '../common/ProvenanceBadge';

interface RelocationTrackerProps {
  habitations?: any;
  sites?: any;
}

export const RelocationTracker: React.FC<RelocationTrackerProps> = () => {
  const activePlans = [
    {
      id: 'PLAN-001',
      habitationName: 'Chooralmala',
      siteName: 'Kalpetta Safe Highland Complex',
      district: 'Wayanad',
      totalPop: 2450,
      movedPop: 1820,
      destinationReadiness: 85,
      infraReadiness: 90,
      status: 'In Progress',
      lastUpdate: '2 hours ago by Field Unit Lead',
    },
    {
      id: 'PLAN-002',
      habitationName: 'Majuli Char Village 4',
      siteName: 'Titabor Safe Model Village',
      district: 'Majuli',
      totalPop: 3100,
      movedPop: 1200,
      destinationReadiness: 70,
      infraReadiness: 65,
      status: 'In Progress',
      lastUpdate: '5 hours ago by District Relief Cell',
    }
  ];

  return (
    <div className="p-6 space-y-6 bg-[#f4f6fc] min-h-full overflow-y-auto">
      <div className="flex justify-between items-center bg-slate-900 p-6 rounded-2xl shadow-md">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="font-display font-extrabold text-2xl text-white tracking-tight">
              Relocation Progress & Monitoring Dashboard
            </h1>
            <ProvenanceBadge tag="Simulated / Demo Data" />
          </div>
          <p className="text-slate-400 text-xs mt-1">
            Real-time execution tracking of approved habitation relocation plans, destination site readiness, and field officer progress logs.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {activePlans.map((plan) => {
          const pct = Math.round((plan.movedPop / plan.totalPop) * 100);
          return (
            <div key={plan.id} className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center space-x-3">
                    <span className="font-extrabold text-white text-base font-display">{plan.habitationName} → {plan.siteName}</span>
                    <span className="px-2 py-0.5 rounded bg-brand-500/20 text-brand-300 font-bold text-xs border border-brand-500/30">
                      {plan.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{plan.district} District • {plan.lastUpdate}</p>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Overall Relocation Progress</span>
                  <span className="text-xl font-extrabold text-emerald-400 font-display">{pct}% Completed</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Population Relocated: <strong>{plan.movedPop.toLocaleString()}</strong> / {plan.totalPop.toLocaleString()}</span>
                  <span>Remaining: <strong>{(plan.totalPop - plan.movedPop).toLocaleString()}</strong></span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                  <div className="bg-gradient-to-r from-teal-500 to-emerald-400 h-full rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="bg-slate-850 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block">Destination Housing</span>
                  <span className="font-extrabold text-white">{plan.destinationReadiness}% Ready</span>
                </div>
                <div className="bg-slate-850 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block">Water & Power Grid</span>
                  <span className="font-extrabold text-white">{plan.infraReadiness}% Functional</span>
                </div>
                <div className="bg-slate-850 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block">Transit Buses Active</span>
                  <span className="font-extrabold text-emerald-400">18 Buses</span>
                </div>
                <div className="bg-slate-850 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block">Medical Camp Setup</span>
                  <span className="font-extrabold text-emerald-400">Operational</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
