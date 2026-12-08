import React, { useState } from 'react';
import { UserRole, Habitation, RelocationSite } from '../../types/geoguard';
import { getRolePermissions } from '../../services/permissions';
import { logDecision } from '../../services/auditLogService';
import { CheckCircle2, Edit3, XCircle, ShieldCheck, FileText, Send, AlertTriangle } from 'lucide-react';

interface ApprovalActionRowProps {
  currentRole: UserRole;
  habitation: Habitation;
  site: RelocationSite;
  onDecisionComplete: (action: 'Approved' | 'Modified' | 'Rejected' | 'Field Verification Requested') => void;
  onGenerateReport: () => void;
}

export const ApprovalActionRow: React.FC<ApprovalActionRowProps> = ({
  currentRole,
  habitation,
  site,
  onDecisionComplete,
  onGenerateReport,
}) => {
  const permissions = getRolePermissions(currentRole);
  const [reasonNote, setReasonNote] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState<string | null>(null);

  const handleActionClick = (action: string) => {
    setShowConfirmModal(action);
  };

  const confirmAction = () => {
    if (!showConfirmModal) return;
    const action = showConfirmModal as 'Approved' | 'Modified' | 'Rejected' | 'Field Verification Requested';
    const finalReason = reasonNote.trim() || `Human authority ${action.toLowerCase()} AI recommendation for ${habitation.name} relocation to ${site.name}.`;

    logDecision({
      actor_role: currentRole,
      actor_name: `Authorized ${currentRole.replace('_', ' ').toUpperCase()}`,
      habitation_id: habitation.id,
      habitation_name: habitation.name,
      district: habitation.district,
      action: action === 'Field Verification Requested' ? 'Modified' : action,
      destination_site_id: site.id,
      destination_site_name: site.name,
      reason: finalReason,
      priority: habitation.priority,
    });

    setShowConfirmModal(null);
    onDecisionComplete(action);
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 font-sans">
      {/* Review Card Summary */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <span className="font-extrabold text-slate-900 uppercase tracking-wider text-[11px]">
            Relocation Recommendation Audit Review
          </span>
          <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-bold text-[10px]">
            {habitation.priority} {habitation.classification}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-slate-700">
          <div>
            <span className="text-slate-500 block text-[10px]">Habitation:</span>
            <strong className="text-slate-900 font-bold">{habitation.name}</strong>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px]">Vulnerability Risk:</span>
            <strong className="text-rose-600 font-extrabold">{habitation.vulnerability_score}/100</strong>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px]">Recommended Site:</span>
            <strong className="text-brand-700 font-bold">{site.name}</strong>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px]">Population to Move:</span>
            <strong className="text-slate-900 font-bold">{habitation.population.toLocaleString()}</strong>
          </div>
        </div>
      </div>

      {/* Permission Check Warning for Unauthorized Roles */}
      {!permissions.canApproveRelocation && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
          <span>
            Read-Only Review Mode: Your role ({currentRole.replace('_', ' ').toUpperCase()}) can inspect details and request field verification, but final approval requires District Collector or SDMA sign-off.
          </span>
        </div>
      )}

      {/* Justification Input */}
      <div className="space-y-1.5 text-xs">
        <label className="block font-semibold text-slate-700">
          Official Decision Justification Note / Field Remarks:
        </label>
        <textarea
          rows={2}
          value={reasonNote}
          onChange={(e) => setReasonNote(e.target.value)}
          placeholder="Enter official reasoning, statutory clearances, or field verification remarks..."
          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex flex-wrap items-center gap-3">
          {permissions.canApproveRelocation && (
            <>
              <button
                onClick={() => handleActionClick('Approved')}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center space-x-2 shadow transition active:scale-95"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Approve Relocation Plan</span>
              </button>

              <button
                onClick={() => handleActionClick('Modified')}
                className="px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 font-semibold text-xs flex items-center space-x-2 transition"
              >
                <Edit3 className="w-4 h-4" />
                <span>Modify Plan Parameters</span>
              </button>

              <button
                onClick={() => handleActionClick('Rejected')}
                className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 font-semibold text-xs flex items-center space-x-2 transition"
              >
                <XCircle className="w-4 h-4" />
                <span>Reject Plan</span>
              </button>
            </>
          )}

          <button
            onClick={() => handleActionClick('Field Verification Requested')}
            className="px-4 py-2.5 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-800 border border-brand-200 font-semibold text-xs flex items-center space-x-2 transition"
          >
            <Send className="w-4 h-4" />
            <span>Request Field Verification</span>
          </button>
        </div>

        <button
          onClick={onGenerateReport}
          className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs flex items-center space-x-2 shadow transition"
        >
          <FileText className="w-4 h-4" />
          <span>Generate Official Report</span>
        </button>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 p-6 rounded-2xl max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-brand-600" />
              <span>Confirm Statutory Action ({showConfirmModal})</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to record <strong className="text-slate-900">{showConfirmModal}</strong> for {habitation.name} relocation to {site.name}? This action will be permanently logged in the audit trail.
            </p>
            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setShowConfirmModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmAction}
                className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow"
              >
                Confirm & Record Decision
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
