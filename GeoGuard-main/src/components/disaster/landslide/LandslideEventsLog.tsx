import React, { useState } from 'react';
import { BaseHazardEvent, LandslideSpecificData } from '../../../types/geoguard';
import { Camera, Navigation, CheckCircle2, ShieldAlert } from 'lucide-react';

interface LandslideEventsLogProps {
  landslideEvents: BaseHazardEvent[];
}

export const LandslideEventsLog: React.FC<LandslideEventsLogProps> = ({ landslideEvents }) => {
  const [uploadedEvidence, setUploadedEvidence] = useState<Record<string, string>>({});
  const [isUploadingId, setIsUploadingId] = useState<string | null>(null);

  const handleMockUpload = (id: string) => {
    setIsUploadingId(id);
    setTimeout(() => {
      setIsUploadingId(null);
      setUploadedEvidence((prev) => ({
        ...prev,
        [id]: 'Field Officer Photo Evidence Verified (Geo-tagged 2026-09-04 18:30)',
      }));
    }, 600);
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex justify-between items-center border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Recent Slope Failures & Road Blockage Log</h3>
          <p className="text-[11px] text-slate-500">Cross-referenced with Road Transport & Evacuation Route Database</p>
        </div>
        <span className="text-xs font-mono text-slate-400">{landslideEvents.length} Events Logged</span>
      </div>

      <div className="space-y-3">
        {landslideEvents.map((evt) => {
          const data = evt.type_specific_data as LandslideSpecificData;
          return (
            <div key={evt.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-extrabold text-xs text-slate-900">{evt.title}</h4>
                  <p className="text-[11px] text-slate-500">{evt.region.district}, {evt.region.state} • {evt.detected_at}</p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-200">
                  {data?.susceptibility_zone} Zone
                </span>
              </div>

              {/* Affected Road Evacuation Routes */}
              <div className="space-y-1 pt-1 border-t border-slate-200/60">
                <span className="text-[10px] font-bold text-slate-600 uppercase flex items-center space-x-1">
                  <Navigation className="w-3 h-3 text-rose-600" />
                  <span>Blocked Evacuation Routes</span>
                </span>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {(data?.affected_road_ids || ['Ghat Road SH-39']).map((road, i) => (
                    <span
                      key={i}
                      className="text-[10px] px-2 py-0.5 rounded bg-rose-50 text-rose-800 font-semibold border border-rose-200 flex items-center space-x-1"
                    >
                      <ShieldAlert className="w-2.5 h-2.5 text-rose-600" />
                      <span>{road}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Field Photo Evidence Upload */}
              <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                {uploadedEvidence[evt.id] ? (
                  <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{uploadedEvidence[evt.id]}</span>
                  </div>
                ) : (
                  <button
                    onClick={() => handleMockUpload(evt.id)}
                    disabled={isUploadingId === evt.id}
                    className="flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-white hover:bg-brand-50 hover:text-brand-600 text-slate-700 font-semibold border border-slate-200 transition cursor-pointer text-[11px]"
                  >
                    <Camera className="w-3 h-3 text-brand-600" />
                    <span>{isUploadingId === evt.id ? 'Uploading Evidence...' : 'Upload Field Photo Evidence'}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
