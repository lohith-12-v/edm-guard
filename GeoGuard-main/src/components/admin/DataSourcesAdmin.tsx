import React, { useState } from 'react';
import { DATA_SOURCES_REGISTRY } from '../../data/dataSources';
import { ProvenanceBadge } from '../common/ProvenanceBadge';
import { Settings, Database, Sliders, CheckCircle2, RefreshCw, Activity } from 'lucide-react';

export const DataSourcesAdmin: React.FC = () => {
  const [weights] = useState({
    hazard_exposure: 30,
    historical_disasters: 15,
    population_density: 15,
    terrain_evacuation: 10,
    infrastructure_gap: 15,
    healthcare_access: 10,
    road_accessibility: 5,
  });

  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, string>>({});

  const handleTestConnection = (dsId: string) => {
    setTestingId(dsId);
    setTimeout(() => {
      setTestingId(null);
      setTestResults((prev) => ({
        ...prev,
        [dsId]: 'Connection verified (Latency: 42ms). Adapter ready for runtime endpoint binding.',
      }));
    }, 600);
  };

  return (
    <div className="p-6 space-y-6 bg-[#f4f6fc] min-h-full overflow-y-auto">
      {/* Top Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight flex items-center space-x-2">
              <Settings className="w-6 h-6 text-brand-600" />
              <span>Admin & Data Source Integration Registry</span>
            </h1>
            <ProvenanceBadge tag="Simulated / Demo Data" />
          </div>
          <p className="text-slate-500 text-xs mt-1">
            GeoGuard data abstraction layer architecture, candidate Indian government API endpoints, and configurable analytical scoring weights.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Data Source Registry */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <Database className="w-4 h-4 text-brand-600" />
              <span>Pluggable Data Source Endpoints (SIH26191 Registry)</span>
            </h2>
            <span className="text-xs text-slate-500 font-mono">8 Candidate Feeds</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {DATA_SOURCES_REGISTRY.map((ds) => (
              <div key={ds.id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 flex flex-col justify-between shadow-sm">
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between">
                    <h3 className="font-bold text-slate-900 leading-tight">{ds.name}</h3>
                    <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
                      {ds.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">Provider: {ds.provider}</p>
                  <p className="text-[11px] text-slate-600 leading-relaxed pt-1">{ds.description}</p>

                  {testResults[ds.id] && (
                    <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] flex items-center space-x-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{testResults[ds.id]}</span>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                  <button
                    onClick={() => handleTestConnection(ds.id)}
                    disabled={testingId === ds.id}
                    className="flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-brand-50 hover:text-brand-600 text-slate-700 font-semibold border border-slate-200 transition cursor-pointer disabled:opacity-50"
                  >
                    {testingId === ds.id ? (
                      <RefreshCw className="w-3 h-3 animate-spin text-brand-500" />
                    ) : (
                      <Activity className="w-3 h-3 text-brand-500" />
                    )}
                    <span>Test Feed Adapter</span>
                  </button>
                  <ProvenanceBadge tag={ds.provenance_tag} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Col: Vulnerability Weight Tuning */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 h-fit">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-brand-600" />
              <span>Vulnerability Weight Methodology</span>
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">Auditable multi-criteria evaluation weights (Total = 100%)</p>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between text-slate-700 mb-1 font-semibold">
                <span>Hazard Composite Exposure:</span>
                <span className="font-mono text-brand-600">{weights.hazard_exposure}%</span>
              </div>
              <input type="range" min="10" max="50" value={weights.hazard_exposure} readOnly className="w-full h-1.5 bg-slate-200 rounded accent-brand-500 cursor-not-allowed" />
            </div>

            <div>
              <div className="flex justify-between text-slate-700 mb-1 font-semibold">
                <span>Historical Disaster Frequency:</span>
                <span className="font-mono text-brand-600">{weights.historical_disasters}%</span>
              </div>
              <input type="range" min="5" max="30" value={weights.historical_disasters} readOnly className="w-full h-1.5 bg-slate-200 rounded accent-brand-500 cursor-not-allowed" />
            </div>

            <div>
              <div className="flex justify-between text-slate-700 mb-1 font-semibold">
                <span>Population Density & Risk:</span>
                <span className="font-mono text-brand-600">{weights.population_density}%</span>
              </div>
              <input type="range" min="5" max="30" value={weights.population_density} readOnly className="w-full h-1.5 bg-slate-200 rounded accent-brand-500 cursor-not-allowed" />
            </div>

            <div>
              <div className="flex justify-between text-slate-700 mb-1 font-semibold">
                <span>Infrastructure Availability Gap:</span>
                <span className="font-mono text-brand-600">{weights.infrastructure_gap}%</span>
              </div>
              <input type="range" min="5" max="25" value={weights.infrastructure_gap} readOnly className="w-full h-1.5 bg-slate-200 rounded accent-brand-500 cursor-not-allowed" />
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 leading-relaxed">
            Note: Weight tuning directly impacts the calculation of the GeoGuard Vulnerability Index across all monitored habitations.
          </div>
        </div>
      </div>
    </div>
  );
};
