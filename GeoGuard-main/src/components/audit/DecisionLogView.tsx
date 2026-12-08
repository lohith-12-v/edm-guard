import React, { useState, useEffect } from 'react';
import { DecisionLogEntry } from '../../types/geoguard';
import { getDecisionLogs } from '../../services/auditLogService';
import { History, CheckCircle2, Edit3, XCircle, Search } from 'lucide-react';
import { ProvenanceBadge } from '../common/ProvenanceBadge';

export const DecisionLogView: React.FC = () => {
  const [logs, setLogs] = useState<DecisionLogEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('All');

  useEffect(() => {
    setLogs(getDecisionLogs());
  }, []);

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.habitation_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.actor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.reason.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAction = actionFilter === 'All' || log.action === actionFilter;
    return matchesSearch && matchesAction;
  });

  return (
    <div className="p-6 space-y-6 bg-[#f4f6fc] min-h-full overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="font-display font-extrabold text-2xl text-white tracking-tight flex items-center space-x-2">
              <History className="w-6 h-6 text-brand-400" />
              <span>Decision History & Audit Trail</span>
            </h1>
            <ProvenanceBadge tag="Verified Data" />
          </div>
          <p className="text-slate-400 text-xs mt-1">
            Unalterable, chronological audit log capturing every human authority sign-off, plan modification, and rejection across GeoGuard.
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center space-x-3 text-xs">
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search audit trail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
            />
          </div>

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="bg-slate-950 text-slate-300 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:outline-none"
          >
            <option value="All">All Actions</option>
            <option value="Approved">Approved</option>
            <option value="Modified">Modified</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Log Feed Table */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-850 border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Ref ID & Date</th>
                <th className="py-3.5 px-4">Authority Actor</th>
                <th className="py-3.5 px-4">Target Habitation</th>
                <th className="py-3.5 px-4">Action Taken</th>
                <th className="py-3.5 px-4">Destination Site</th>
                <th className="py-3.5 px-4">Official Reason & Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-850/50 transition">
                  <td className="py-3.5 px-4 font-mono">
                    <span className="font-bold text-white block">{log.id}</span>
                    <span className="text-[10px] text-slate-500">{log.timestamp}</span>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-slate-200 block">{log.actor_name}</span>
                    <span className="text-[10px] text-brand-400 uppercase font-bold">{log.actor_role}</span>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="font-bold text-white">{log.habitation_name}</span>
                    <span className="text-[10px] text-slate-500 block">{log.district} ({log.priority})</span>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded font-bold text-[11px] ${
                      log.action === 'Approved' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                      log.action === 'Modified' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                      'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    }`}>
                      {log.action === 'Approved' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                      {log.action === 'Modified' && <Edit3 className="w-3 h-3 mr-1" />}
                      {log.action === 'Rejected' && <XCircle className="w-3 h-3 mr-1" />}
                      {log.action}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 font-medium text-slate-300">
                    {log.destination_site_name || 'N/A'}
                  </td>

                  <td className="py-3.5 px-4 text-slate-300 max-w-md">
                    <p className="line-clamp-2 leading-relaxed">{log.reason}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
