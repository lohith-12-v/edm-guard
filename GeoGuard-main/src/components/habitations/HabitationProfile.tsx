import React from 'react';
import { Habitation } from '../../types/geoguard';
import { X, ArrowRight, CheckCircle, XCircle, MapPin, Activity } from 'lucide-react';
import { ProvenanceBadge } from '../common/ProvenanceBadge';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

interface HabitationProfileProps {
  habitation: Habitation;
  onClose: () => void;
  onSelectHabitationForStudio: (h: Habitation) => void;
}

export const HabitationProfile: React.FC<HabitationProfileProps> = ({
  habitation,
  onClose,
  onSelectHabitationForStudio,
}) => {
  const radarData = [
    { subject: 'Hazard Exposure (30)', value: habitation.vulnerability_breakdown.hazard_exposure, fullMark: 30 },
    { subject: 'Historical Disasters (15)', value: habitation.vulnerability_breakdown.historical_disasters, fullMark: 15 },
    { subject: 'Population Density (15)', value: habitation.vulnerability_breakdown.population_density, fullMark: 15 },
    { subject: 'Terrain / Evac (10)', value: habitation.vulnerability_breakdown.terrain_evacuation, fullMark: 10 },
    { subject: 'Infra Gap (15)', value: habitation.vulnerability_breakdown.infrastructure_gap, fullMark: 15 },
    { subject: 'Healthcare Gap (10)', value: habitation.vulnerability_breakdown.healthcare_access, fullMark: 10 },
    { subject: 'Road Gap (5)', value: habitation.vulnerability_breakdown.road_accessibility, fullMark: 5 },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 lg:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col font-sans">
        {/* Header */}
        <div className="p-6 border-b border-slate-200 flex items-start justify-between bg-white sticky top-0 z-10">
          <div className="space-y-1">
            <div className="flex items-center space-x-3">
              <h2 className="text-xl font-extrabold text-slate-900 font-display">{habitation.name}</h2>
              <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                habitation.priority === 'P1' ? 'bg-rose-100 text-rose-700 border border-rose-200' :
                habitation.priority === 'P2' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                'bg-sky-100 text-sky-700 border border-sky-200'
              }`}>
                {habitation.priority} {habitation.classification}
              </span>
              <ProvenanceBadge tag={habitation.provenance} />
            </div>
            <p className="text-xs text-slate-500 flex items-center space-x-2">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{habitation.district}, {habitation.state}</span>
              <span className="text-slate-300">•</span>
              <span>Coordinates: [{habitation.coordinates[1].toFixed(4)}, {habitation.coordinates[0].toFixed(4)}]</span>
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-900 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Top Score & Radar Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Score Card */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4 flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">GeoGuard Vulnerability Score</span>
                <div className="text-4xl font-extrabold font-display text-rose-600 mt-2">
                  {habitation.vulnerability_score} <span className="text-sm font-normal text-slate-500">/ 100</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden mt-3">
                  <div
                    className="bg-gradient-to-r from-amber-500 to-rose-500 h-full rounded-full"
                    style={{ width: `${habitation.vulnerability_score}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-200 pt-3">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Data Confidence:</span>
                  <span className="font-bold text-emerald-700">{habitation.confidence}</span>
                </div>
                <div className="text-[11px] text-slate-600 space-y-1">
                  {habitation.confidence_reasons.map((r, i) => (
                    <div key={i} className="flex items-center space-x-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>{r}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Radar Breakdown Chart */}
            <div className="md:col-span-2 bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col justify-between">
              <span className="text-xs font-bold text-slate-800 block mb-2">Multi-Criteria Vulnerability Breakdown</span>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                    <PolarGrid stroke="#cbd5e1" />
                    <PolarAngleAxis dataKey="subject" stroke="#475569" fontSize={10} />
                    <PolarRadiusAxis angle={30} domain={[0, 30]} stroke="#94a3b8" fontSize={9} />
                    <Radar name="Vulnerability" dataKey="value" stroke="#dc2626" fill="#ef4444" fillOpacity={0.35} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* AI Rationale Paragraph */}
          <div className="bg-gradient-to-r from-slate-50 to-brand-50 p-4 rounded-xl border border-brand-200 space-y-2">
            <div className="flex items-center space-x-2 text-brand-800 font-bold text-xs">
              <Activity className="w-4 h-4 text-sky-600" />
              <span>AI Analytical Risk Explanation</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed font-sans">{habitation.ai_rationale}</p>
          </div>

          {/* Hazard Sub-Scores & Demographics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Hazards */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Hazard Exposure Intensity</h3>
              <div className="space-y-2 text-xs">
                <div>
                  <div className="flex justify-between text-slate-700 mb-1">
                    <span>Flood Inundation Risk</span>
                    <span className="font-bold text-sky-700">{habitation.hazard_scores.flood}/100</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div className="bg-sky-500 h-full rounded-full" style={{ width: `${habitation.hazard_scores.flood}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-slate-700 mb-1">
                    <span>Landslide Susceptibility</span>
                    <span className="font-bold text-amber-700">{habitation.hazard_scores.landslide}/100</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: `${habitation.hazard_scores.landslide}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-slate-700 mb-1">
                    <span>Seismic Vulnerability</span>
                    <span className="font-bold text-purple-700">{habitation.hazard_scores.seismic}/100</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div className="bg-purple-500 h-full rounded-full" style={{ width: `${habitation.hazard_scores.seismic}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Infrastructure Readiness Checklist */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Infrastructure Availability Checklist</h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center space-x-2 bg-white p-2 rounded border border-slate-200">
                  {habitation.infra_flags.all_weather_road ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-rose-500" />}
                  <span className="text-slate-800">All-Weather Road</span>
                </div>
                <div className="flex items-center space-x-2 bg-white p-2 rounded border border-slate-200">
                  {habitation.infra_flags.hospital ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-rose-500" />}
                  <span className="text-slate-800">Healthcare Facility</span>
                </div>
                <div className="flex items-center space-x-2 bg-white p-2 rounded border border-slate-200">
                  {habitation.infra_flags.cyclone_flood_shelter ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-rose-500" />}
                  <span className="text-slate-800">Disaster Shelter</span>
                </div>
                <div className="flex items-center space-x-2 bg-white p-2 rounded border border-slate-200">
                  {habitation.infra_flags.piped_water ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-rose-500" />}
                  <span className="text-slate-800">Piped Water Supply</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer CTA Bar */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 sticky bottom-0 z-10 flex items-center justify-between">
          <div className="text-xs text-slate-600">
            Relocation Status: <strong className="text-amber-800 font-semibold">{habitation.relocation_status}</strong>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-100 transition"
            >
              Close Profile
            </button>
            <button
              onClick={() => {
                onClose();
                onSelectHabitationForStudio(habitation);
              }}
              className="px-5 py-2 rounded-lg bg-gradient-to-r from-brand-600 to-sky-600 hover:from-brand-500 hover:to-sky-500 text-white text-xs font-semibold flex items-center space-x-2 shadow transition active:scale-95"
            >
              <span>Assess Relocation Options</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
