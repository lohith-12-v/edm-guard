import React, { useState } from 'react';
import { Habitation, RelocationSite, UserRole, SiteMatchResult } from '../../types/geoguard';
import { evaluateSiteMatch, estimateResourceRequirements } from '../../services/matchingEngine';
import { CapacityMeter } from './CapacityMeter';
import { ApprovalActionRow } from './ApprovalActionRow';
import { ProvenanceBadge } from '../common/ProvenanceBadge';
import { ShieldAlert, ArrowRight, Activity, Check } from 'lucide-react';

interface RelocationStudioProps {
  currentRole: UserRole;
  habitations: Habitation[];
  sites: RelocationSite[];
  selectedHabitation: Habitation;
  onSelectHabitation: (h: Habitation) => void;
  onNavigateToTab: (tab: any) => void;
}

export const RelocationStudio: React.FC<RelocationStudioProps> = ({
  currentRole,
  habitations,
  sites,
  selectedHabitation,
  onSelectHabitation,
  onNavigateToTab,
}) => {
  const [activeStep, setActiveStep] = useState<number>(1);

  // Compute site matches for selected habitation
  const candidateMatches: SiteMatchResult[] = sites
    .map(s => evaluateSiteMatch(selectedHabitation, s))
    .sort((a, b) => b.match_score - a.match_score);

  const [selectedSiteIndex, setSelectedSiteIndex] = useState<number>(0);
  const selectedMatch = candidateMatches[selectedSiteIndex] || candidateMatches[0];
  const selectedSite = selectedMatch.site;

  const resources = estimateResourceRequirements(selectedHabitation.population);
  const totalCostLakhs = resources.reduce((a, b) => a + b.est_cost_inr_lakhs, 0);

  return (
    <div className="p-6 space-y-6 bg-[#f4f6fc] min-h-full overflow-y-auto font-sans">
      {/* Top Header & Village Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight">
              Relocation Decision Studio
            </h1>
            <ProvenanceBadge tag="Simulated / Demo Data" />
          </div>
          <p className="text-slate-500 text-xs mt-1">
            End-to-end carrying capacity assessment, site matching, resource planning, and human authority approval.
          </p>
        </div>

        {/* Selected Habitation Dropdown */}
        <div className="flex items-center space-x-2 bg-slate-50 p-2 rounded-xl border border-slate-200">
          <span className="text-xs text-slate-600 font-medium">Target Village:</span>
          <select
            value={selectedHabitation.id}
            onChange={(e) => {
              const found = habitations.find(h => h.id === e.target.value);
              if (found) onSelectHabitation(found);
            }}
            className="bg-white text-slate-900 font-bold text-xs rounded-lg px-3 py-1.5 border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer shadow-sm"
          >
            {habitations.map(h => (
              <option key={h.id} value={h.id}>
                {h.name} ({h.district}) — Risk {h.vulnerability_score}/100 [{h.priority}]
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Step Stepper Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-xs font-semibold">
        {[
          { step: 1, label: '1. Risk Rationale' },
          { step: 2, label: '2. Candidate Sites' },
          { step: 3, label: '3. Carrying Capacity' },
          { step: 4, label: '4. Resource Plan' },
          { step: 5, label: '5. Human Sign-Off' },
        ].map((s) => (
          <button
            key={s.step}
            onClick={() => setActiveStep(s.step)}
            className={`p-3 rounded-xl border text-center transition ${
              activeStep === s.step
                ? 'bg-brand-600 text-white border-brand-600 shadow-md font-bold'
                : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* STEP 1: Risk & Recommendation Summary */}
      {activeStep === 1 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-sm">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center space-x-3">
                <h2 className="text-xl font-bold text-slate-900 font-display">{selectedHabitation.name} Risk Assessment</h2>
                <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                  selectedHabitation.priority === 'P1' ? 'bg-rose-100 text-rose-700 border border-rose-200' : 'bg-amber-100 text-amber-700 border border-amber-200'
                }`}>
                  {selectedHabitation.priority} {selectedHabitation.classification}
                </span>
              </div>
              <p className="text-xs text-slate-500">{selectedHabitation.district}, {selectedHabitation.state} • Terrain: {selectedHabitation.terrain}</p>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-500 block">Vulnerability Index</span>
              <span className="text-3xl font-extrabold font-display text-rose-600">{selectedHabitation.vulnerability_score}/100</span>
            </div>
          </div>

          <div className="bg-brand-50/60 p-4 rounded-xl border border-brand-200 space-y-2">
            <span className="text-xs font-bold text-brand-800 flex items-center">
              <Activity className="w-4 h-4 mr-1 text-sky-600" />
              AI Vulnerability Rationale
            </span>
            <p className="text-xs text-slate-700 leading-relaxed">{selectedHabitation.ai_rationale}</p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span className="text-slate-500 block">Population at Risk</span>
              <span className="text-base font-extrabold text-slate-900">{selectedHabitation.population.toLocaleString()} residents</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span className="text-slate-500 block">Households</span>
              <span className="text-base font-extrabold text-slate-900">{selectedHabitation.households} hh</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span className="text-slate-500 block">Flood Hazard Score</span>
              <span className="text-base font-extrabold text-sky-700">{selectedHabitation.hazard_scores.flood}/100</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span className="text-slate-500 block">Landslide Hazard Score</span>
              <span className="text-base font-extrabold text-amber-700">{selectedHabitation.hazard_scores.landslide}/100</span>
            </div>
          </div>

          <button
            onClick={() => setActiveStep(2)}
            className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs flex items-center space-x-2 transition shadow"
          >
            <span>Proceed to Candidate Site Comparison</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 2: Candidate Site Comparison */}
      {activeStep === 2 && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">Ranked Candidate Relocation Sites for {selectedHabitation.name}</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {candidateMatches.map((match, idx) => (
                <div
                  key={match.site.id}
                  onClick={() => setSelectedSiteIndex(idx)}
                  className={`p-4 rounded-xl border cursor-pointer transition space-y-3 ${
                    selectedSiteIndex === idx
                      ? 'bg-brand-50 border-brand-500 ring-2 ring-brand-500/40 shadow'
                      : 'bg-slate-50 border-slate-200 hover:border-brand-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-slate-900">{match.site.name}</span>
                        {idx === 0 && (
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                            ★ Top Recommended Match
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">{match.site.district} • Distance: {match.distance_km} km</p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 block">Match Score</span>
                      <span className="text-xl font-extrabold text-emerald-700 font-display">{match.match_score}%</span>
                    </div>
                  </div>

                  {/* Checklist */}
                  <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                    <div className="flex items-center space-x-1 text-slate-700">
                      {match.checklist.safe_zone ? <Check className="w-3 h-3 text-emerald-600" /> : <ShieldAlert className="w-3 h-3 text-rose-500" />}
                      <span>Safe Zone</span>
                    </div>
                    <div className="flex items-center space-x-1 text-slate-700">
                      {match.checklist.capacity_available ? <Check className="w-3 h-3 text-emerald-600" /> : <ShieldAlert className="w-3 h-3 text-rose-500" />}
                      <span>Capacity OK</span>
                    </div>
                    <div className="flex items-center space-x-1 text-slate-700">
                      {match.checklist.road_access ? <Check className="w-3 h-3 text-emerald-600" /> : <ShieldAlert className="w-3 h-3 text-rose-500" />}
                      <span>Road Connected</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setActiveStep(3)}
              className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs flex items-center space-x-2 transition shadow mt-4"
            >
              <span>Run Carrying Capacity Audit</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Carrying Capacity Assessment Engine */}
      {activeStep === 3 && (
        <div className="space-y-6">
          <CapacityMeter
            site={selectedSite}
            incomingPopulation={selectedHabitation.population}
          />

          <button
            onClick={() => setActiveStep(4)}
            className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs flex items-center space-x-2 transition shadow"
          >
            <span>Proceed to Resource & Cost Planning</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 4: Resource & Budget Strategy */}
      {activeStep === 4 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Est. Resettlement Resource Requirements</h2>
              <p className="text-xs text-slate-500">Calculated for {selectedHabitation.population.toLocaleString()} residents to {selectedSite.name}</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500 block">Total Est. Budget</span>
              <span className="text-2xl font-extrabold text-brand-700 font-display">₹{(totalCostLakhs / 100).toFixed(2)} Cr</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {resources.map((r, i) => (
              <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div className="flex justify-between font-bold text-slate-900">
                  <span>{r.category}</span>
                  <span className="text-brand-700">₹{r.est_cost_inr_lakhs} Lakhs</span>
                </div>
                <p className="text-[11px] text-slate-600">{r.item} ({r.quantity} {r.unit})</p>
              </div>
            ))}
          </div>

          <button
            onClick={() => setActiveStep(5)}
            className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs flex items-center space-x-2 transition shadow"
          >
            <span>Proceed to Human Sign-Off</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 5: Official Human Sign-off & Audit */}
      {activeStep === 5 && (
        <div className="space-y-6">
          <ApprovalActionRow
            currentRole={currentRole}
            habitation={selectedHabitation}
            site={selectedSite}
            onDecisionComplete={(action) => {
              if (action === 'Approved') {
                onNavigateToTab('audit-log');
              }
            }}
            onGenerateReport={() => onNavigateToTab('reports')}
          />
        </div>
      )}
    </div>
  );
};
